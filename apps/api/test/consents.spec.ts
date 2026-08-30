import { afterAll, beforeEach, describe, expect, it } from "bun:test";
import { db } from "@crm/db";
import { ConsentsService } from "../src/consents/consents.service";
import { DocumentsService } from "../src/documents/documents.service";
import { LeadsService } from "../src/leads/leads.service";

const suffix = process.env.TEST_RUN_ID ?? "consents-spec";
const firstName = `Nadia-${suffix}`;

const leads = new LeadsService(db);
const consents = new ConsentsService(db);
const documents = new DocumentsService(db, consents);

const CIN = Buffer.from("une photo de CIN").toString("base64");

async function newLead() {
	return leads.capture({
		firstName,
		lastName: "El Fassi",
		phone: "0664112233",
		email: null,
		customerType: "B2C",
		source: "WEBSITE",
		ownerId: null,
	});
}

async function cleanup() {
	await db.subscriptionDocument.deleteMany({
		where: { contact: { firstName } },
	});
	await db.contactConsent.deleteMany({ where: { contact: { firstName } } });
	await db.contact.deleteMany({ where: { firstName } });
}

beforeEach(cleanup);
afterAll(cleanup);

describe("consent gates identity documents", () => {
	it("refuses a CIN when nothing was consented", async () => {
		const lead = await newLead();

		expect(
			documents.upload({
				contactId: lead.id,
				dealId: null,
				type: "CIN_RECTO",
				mimeType: "image/jpeg",
				contentBase64: CIN,
				extractedData: null,
				extractionSource: null,
			}),
		).rejects.toThrow();

		expect(await db.subscriptionDocument.count()).toBe(0);
	});

	it("stores the CIN and its extraction once consent is recorded", async () => {
		const lead = await newLead();

		await consents.record({
			contactId: lead.id,
			purpose: "ID_DOCUMENT",
			granted: true,
			source: "chatbot-web",
			evidence: { question: "Acceptez-vous que nous conservions votre CIN ?" },
		});

		const stored = await documents.upload({
			contactId: lead.id,
			dealId: null,
			type: "CIN_RECTO",
			mimeType: "image/jpeg",
			contentBase64: CIN,
			extractedData: { numero: "AB123456", nom: "El Fassi", prenom: "Nadia" },
			extractionSource: "openrouter/vision",
		});

		expect(stored.status).toBe("RECEIVED");
		expect(stored.fileSizeBytes).toBe(16);
		expect(stored.contactId).toBe(lead.id);
		expect(stored.dealId).toBeNull();

		const row = await db.subscriptionDocument.findUniqueOrThrow({
			where: { id: stored.id },
		});

		expect(row.fileData).not.toBeNull();
		expect(row.extractedAt).not.toBeNull();
		expect(row.extractionSource).toBe("openrouter/vision");
	});

	it("refuses again once consent is revoked", async () => {
		const lead = await newLead();

		await consents.record({
			contactId: lead.id,
			purpose: "ID_DOCUMENT",
			granted: true,
			source: "chatbot-web",
			evidence: null,
		});
		await consents.record({
			contactId: lead.id,
			purpose: "ID_DOCUMENT",
			granted: false,
			source: "demande du client",
			evidence: null,
		});

		expect(await consents.allows(lead.id, "ID_DOCUMENT")).toBe(false);

		expect(
			documents.upload({
				contactId: lead.id,
				dealId: null,
				type: "CIN_RECTO",
				mimeType: "image/jpeg",
				contentBase64: CIN,
				extractedData: null,
				extractionSource: null,
			}),
		).rejects.toThrow();
	});

	it("does not gate a document that is not an identity paper", async () => {
		const lead = await newLead();

		const stored = await documents.upload({
			contactId: lead.id,
			dealId: null,
			type: "RIB",
			mimeType: "application/pdf",
			contentBase64: CIN,
			extractedData: null,
			extractionSource: null,
		});

		expect(stored.type).toBe("RIB");
	});

	it("keeps one row per contact and document type", async () => {
		const lead = await newLead();

		await consents.record({
			contactId: lead.id,
			purpose: "ID_DOCUMENT",
			granted: true,
			source: "chatbot-web",
			evidence: null,
		});

		const first = await documents.upload({
			contactId: lead.id,
			dealId: null,
			type: "CIN_RECTO",
			mimeType: "image/jpeg",
			contentBase64: CIN,
			extractedData: null,
			extractionSource: null,
		});
		const second = await documents.upload({
			contactId: lead.id,
			dealId: null,
			type: "CIN_RECTO",
			mimeType: "image/png",
			contentBase64: Buffer.from("une meilleure photo").toString("base64"),
			extractedData: null,
			extractionSource: null,
		});

		expect(second.id).toBe(first.id);
		expect(
			await db.subscriptionDocument.count({ where: { contactId: lead.id } }),
		).toBe(1);
	});
});
