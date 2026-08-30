import { afterAll, beforeEach, describe, expect, it } from "bun:test";
import { db } from "@crm/db";
import { LeadsService } from "../src/leads/leads.service";
import {
	INDIVIDUALS_COMPANY_ID,
	QualificationsService,
} from "../src/qualifications/qualifications.service";

const suffix = process.env.TEST_RUN_ID ?? "qual-spec";
const firstName = `Salma-${suffix}`;
const ownerId = `owner-${suffix}`;

const leads = new LeadsService(db);
const service = new QualificationsService(db);

const blank = {
	customerType: "B2C" as const,
	need: null,
	productInterest: null,
	address: null,
	city: null,
	urgency: null,
	currentProvider: null,
	budgetMad: null,
	intent: null,
	notes: null,
	eligibility: null,
	temperature: null,
	qualified: null,
	score: null,
	scoreSource: null,
};

async function newLead() {
	return leads.capture({
		firstName,
		lastName: "Idrissi",
		phone: "0712345678",
		email: null,
		customerType: "B2C",
		source: "WEBSITE",
		ownerId: null,
	});
}

async function cleanup() {
	await db.qualification.deleteMany({ where: { contact: { firstName } } });
	await db.dealContact.deleteMany({ where: { contact: { firstName } } });
	await db.deal.deleteMany({ where: { ownerId } });
	await db.contact.deleteMany({ where: { firstName } });
}

beforeEach(async () => {
	await cleanup();
	await db.appSetting.upsert({
		where: { id: "app" },
		create: { id: "app", reportingCurrency: "MAD" },
		update: { reportingCurrency: "MAD" },
	});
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

describe("QualificationsService", () => {
	it("saves an incomplete qualification and creates no deal", async () => {
		const lead = await newLead();
		const saved = await service.save({
			...blank,
			contactId: lead.id,
			notes: "a raccroché",
		});

		expect(saved.completedAt).toBeNull();
		expect(saved.dealId).toBeNull();
	});

	it("refuses to complete without a need", async () => {
		const lead = await newLead();
		const saved = await service.save({ ...blank, contactId: lead.id });

		expect(service.complete(saved.id, ownerId)).rejects.toThrow();
	});

	it("creates an Opportunity and qualifies the contact", async () => {
		const lead = await newLead();
		const saved = await service.save({
			...blank,
			contactId: lead.id,
			need: "INTERNET",
			productInterest: "FIBRE",
			address: "12 rue Tarik, Maarif",
			city: "Casablanca",
			urgency: "immédiat",
			currentProvider: "IAM",
			budgetMad: 300,
			intent: "élevé",
			eligibility: "FIBRE",
			score: 82,
			scoreSource: "n8n",
		});

		const done = await service.complete(saved.id, ownerId);
		const contact = await db.contact.findUniqueOrThrow({
			where: { id: lead.id },
		});
		const deal = await db.deal.findUniqueOrThrow({
			where: { id: done.dealId as string },
		});

		expect(done.completedAt).not.toBeNull();
		expect(contact.lifecycleStatus).toBe("QUALIFIED");
		expect(deal.stage).toBe("DEMO_BOOKED");
		expect(deal.currency).toBe("MAD");
		expect(deal.companyId).toBe(INDIVIDUALS_COMPANY_ID);
	});

	it("updates only the fields it was given", async () => {
		const lead = await newLead();
		const saved = await service.save({
			...blank,
			contactId: lead.id,
			need: "INTERNET",
			city: "Casablanca",
		});

		await service.update({
			id: saved.id,
			address: "5 rue Tarik",
			temperature: "HOT",
		});

		const row = await db.qualification.findUniqueOrThrow({
			where: { id: saved.id },
		});

		expect(row.need).toBe("INTERNET");
		expect(row.city).toBe("Casablanca");
		expect(row.address).toBe("5 rue Tarik");
		expect(row.temperature).toBe("HOT");
	});

	it("refuses to update a qualification that is already complete", async () => {
		const lead = await newLead();
		const saved = await service.save({
			...blank,
			contactId: lead.id,
			need: "MOBILE",
			eligibility: "ADSL",
		});
		await service.complete(saved.id, ownerId);

		expect(service.update({ id: saved.id, city: "Rabat" })).rejects.toThrow();
	});

	it("marks the contact LOST when the address is not eligible", async () => {
		const lead = await newLead();
		const saved = await service.save({
			...blank,
			contactId: lead.id,
			need: "INTERNET",
			productInterest: "FIBRE",
			city: "Casablanca",
			eligibility: "NOT_ELIGIBLE",
			score: 10,
			scoreSource: "n8n",
		});

		const done = await service.complete(saved.id, ownerId);
		const contact = await db.contact.findUniqueOrThrow({
			where: { id: lead.id },
		});

		expect(done.dealId).toBeNull();
		expect(done.completedAt).not.toBeNull();
		expect(contact.lifecycleStatus).toBe("LOST");
	});

	it("leaves nothing behind when the deal cannot be created", async () => {
		const lead = await newLead();
		const saved = await service.save({
			...blank,
			contactId: lead.id,
			need: "MOBILE",
			eligibility: "ADSL",
		});

		expect(service.complete(saved.id, "no-such-user")).rejects.toThrow();

		const contact = await db.contact.findUniqueOrThrow({
			where: { id: lead.id },
		});
		const after = await db.qualification.findUniqueOrThrow({
			where: { id: saved.id },
		});

		expect(contact.lifecycleStatus).toBe("LEAD");
		expect(after.completedAt).toBeNull();
	});
});
