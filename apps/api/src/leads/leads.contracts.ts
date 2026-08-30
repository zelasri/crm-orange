import { z } from "zod";

export const leadSource = z.enum([
	"WEBSITE",
	"WHATSAPP",
	"PHONE",
	"FACEBOOK",
	"INSTAGRAM",
	"BOUTIQUE",
	"TERRAIN",
	"REFERRAL",
	"CAMPAIGN",
	"OTHER",
]);

export const lifecycleStatus = z.enum([
	"LEAD",
	"QUALIFIED",
	"CUSTOMER",
	"LOST",
]);

export const customerType = z.enum(["B2C", "B2B"]);

export const leadCaptureInput = z.object({
	firstName: z.string().trim().min(1).max(80),
	lastName: z.string().trim().max(80).nullable().default(null),
	phone: z.string().trim().min(1).max(30),
	email: z.email().nullable().default(null),
	customerType,
	source: leadSource,
	ownerId: z.string().min(1).nullable().default(null),
});

export const leadContactOutput = z.object({
	id: z.string(),
	firstName: z.string(),
	lastName: z.string().nullable(),
	phoneE164: z.string().nullable(),
	email: z.string().nullable(),
	lifecycleStatus,
	customerType: customerType.nullable(),
	leadSource: leadSource.nullable(),
});

export type LeadCaptureInput = z.infer<typeof leadCaptureInput>;
export type LeadContact = z.infer<typeof leadContactOutput>;
