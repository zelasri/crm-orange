import { z } from "zod";

export const consentPurpose = z.enum([
	"DATA_PROCESSING",
	"ID_DOCUMENT",
	"EMAIL_MARKETING",
	"SMS_MARKETING",
	"WHATSAPP",
]);

export const consentRecordInput = z.object({
	contactId: z.string().min(1),
	purpose: consentPurpose,
	granted: z.boolean(),
	source: z.string().trim().min(1).max(120),
	evidence: z.record(z.string(), z.json()).nullable().default(null),
});

export const consentOutput = z.object({
	id: z.string(),
	contactId: z.string(),
	purpose: consentPurpose,
	grantedAt: z.date().nullable(),
	revokedAt: z.date().nullable(),
	source: z.string(),
});

export const consentListInput = z.object({ contactId: z.string().min(1) });

export type ConsentRecordInput = z.infer<typeof consentRecordInput>;
export type Consent = z.infer<typeof consentOutput>;
export type ConsentPurpose = z.infer<typeof consentPurpose>;
