import { afterAll, beforeEach, describe, expect, it } from "bun:test";
import { db } from "@crm/db";
import { LeadsService } from "../src/leads/leads.service";

const suffix = process.env.TEST_RUN_ID ?? "leads-spec";
const phone = "0612345678";
const e164 = "+212612345678";
const firstName = `Youssef-${suffix}`;

const service = new LeadsService(db);

const input = {
	firstName,
	lastName: "Benali",
	phone,
	email: null,
	customerType: "B2C" as const,
	source: "WHATSAPP" as const,
	ownerId: null,
};

beforeEach(async () => {
	await db.contact.deleteMany({ where: { firstName } });
});

afterAll(async () => {
	await db.contact.deleteMany({ where: { firstName } });
});

describe("LeadsService", () => {
	it("stores the phone in E.164 and starts as LEAD", async () => {
		const lead = await service.capture(input);

		expect(lead.phoneE164).toBe(e164);
		expect(lead.lifecycleStatus).toBe("LEAD");
		expect(lead.leadSource).toBe("WHATSAPP");
	});

	it("matches the same person written differently", async () => {
		const first = await service.capture(input);
		const second = await service.capture({
			...input,
			phone: "+212 612 34 56 78",
		});

		expect(second.id).toBe(first.id);
		expect(await db.contact.count({ where: { firstName } })).toBe(1);
	});

	it("never overwrites the original acquisition source", async () => {
		await service.capture(input);
		const again = await service.capture({ ...input, source: "FACEBOOK" });

		expect(again.leadSource).toBe("WHATSAPP");
	});

	it("refuses a phone that is not Moroccan", async () => {
		expect(
			service.capture({ ...input, phone: "+33612345678" }),
		).rejects.toThrow();
	});

	it("keeps the source when the lead becomes a customer", async () => {
		const lead = await service.capture(input);
		const customer = await service.setLifecycle(lead.id, "CUSTOMER");

		expect(customer.id).toBe(lead.id);
		expect(customer.leadSource).toBe("WHATSAPP");
		expect(customer.lifecycleStatus).toBe("CUSTOMER");
	});
});
