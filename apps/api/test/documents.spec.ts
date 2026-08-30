import { afterAll, beforeEach, describe, expect, it } from "bun:test";
import { db } from "@crm/db";
import { ConsentsService } from "../src/consents/consents.service";
import { DocumentsService } from "../src/documents/documents.service";
import { LeadsService } from "../src/leads/leads.service";
import { QualificationsService } from "../src/qualifications/qualifications.service";

const suffix = process.env.TEST_RUN_ID ?? "docs-spec";
const firstName = `Karim-${suffix}`;
const ownerId = `owner-docs-${suffix}`;

const leads = new LeadsService(db);
const quals = new QualificationsService(db);
const consents = new ConsentsService(db);
const documents = new DocumentsService(db, consents);

const blank = {
	need: "INTERNET" as const,
	productInterest: "FIBRE" as const,
	address: "22 boulevard Zerktouni",
	city: "Casablanca",
	urgency: null,
	currentProvider: null,
	budgetMad: null,
	intent: null,
	notes: null,
	eligibility: "FIBRE" as const,
	temperature: null,
	qualified: null,
	score: null,
	scoreSource: null,
};

async function cleanup() {
	await db.qualification.deleteMany({ where: { contact: { firstName } } });
	await db.dealContact.deleteMany({ where: { contact: { firstName } } });
	await db.subscriptionDocument.deleteMany({ where: { deal: { ownerId } } });
	await db.deal.deleteMany({ where: { ownerId } });
	await db.contact.deleteMany({ where: { firstName } });
}

async function qualifiedDeal(customerType: "B2C" | "B2B", phone: string) {
	const lead = await leads.capture({
		firstName,
		lastName: "Tazi",
		phone,
		email: null,
		customerType,
		source: "BOUTIQUE",
		ownerId: null,
	});

	const saved = await quals.save({
		...blank,
		contactId: lead.id,
		customerType,
	});
	const done = await quals.complete(saved.id, ownerId);

	return done.dealId as string;
}

beforeEach(async () => {
	await cleanup();
	await db.user.upsert({
		where: { id: ownerId },
		create: {
			id: ownerId,
			name: "Owner",
			email: `${ownerId}@test.local`,
			emailVerified: true,
			updatedAt: new Date(),
		},
		update: {},
	});
});

afterAll(cleanup);

describe("DocumentsService", () => {
	it("opens a B2C dossier with four documents required", async () => {
		const dealId = await qualifiedDeal("B2C", "0661000001");
		const rows = await documents.list(dealId);

		expect(rows.map((row) => row.type).sort()).toEqual([
			"CIN_RECTO",
			"CIN_VERSO",
			"CONTRACT_SIGNED",
			"RIB",
		]);
		expect(rows.every((row) => row.status === "REQUIRED")).toBe(true);
	});

	it("adds the company papers for a B2B dossier", async () => {
		const dealId = await qualifiedDeal("B2B", "0661000002");
		const rows = await documents.list(dealId);

		expect(rows).toHaveLength(6);
		expect(rows.map((row) => row.type)).toContain("REGISTRE_COMMERCE");
		expect(rows.map((row) => row.type)).toContain("ICE_ATTESTATION");
	});

	it("reports what is still missing", async () => {
		const dealId = await qualifiedDeal("B2C", "0661000003");
		const rows = await documents.list(dealId);
		const rib = rows.find((row) => row.type === "RIB");

		const after = await documents.validate(rib?.id as string);

		expect(after.complete).toBe(false);
		expect(after.missing).toHaveLength(3);
	});

	it("moves the deal to dossier complet on the last document", async () => {
		const dealId = await qualifiedDeal("B2C", "0661000004");
		const rows = await documents.list(dealId);

		let last = await documents.dossier(dealId);
		for (const row of rows) {
			last = await documents.validate(row.id);
		}

		const deal = await db.deal.findUniqueOrThrow({ where: { id: dealId } });

		expect(last.complete).toBe(true);
		expect(deal.stage).toBe("DECISION_MAKER_BOUGHT_IN");
	});

	it("keeps a rejected document out of the complete dossier", async () => {
		const dealId = await qualifiedDeal("B2C", "0661000005");
		const rows = await documents.list(dealId);
		const cin = rows.find((row) => row.type === "CIN_RECTO");

		await documents.receive(cin?.id as string, "https://blob.test/cin.pdf");
		const rejected = await documents.reject(cin?.id as string, "illisible");
		const dossier = await documents.dossier(dealId);

		expect(rejected.status).toBe("REJECTED");
		expect(rejected.rejectedReason).toBe("illisible");
		expect(dossier.missing).toContain("CIN_RECTO");
	});
});
