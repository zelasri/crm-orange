import { z } from "zod";

export const qualificationSaveInput = z.object({
	contactId: z.string().min(1),
	customerType: z.enum(["B2C", "B2B"]),
	need: z.enum(["INTERNET", "MOBILE", "BOX"]).nullable().default(null),
	productInterest: z
		.enum([
			"FIBRE",
			"ADSL",
			"DAR_BOX",
			"FORFAIT_MOBILE",
			"FLOTTE_MOBILE",
			"LIGNE_FIXE",
		])
		.nullable()
		.default(null),
	address: z.string().trim().max(300).nullable().default(null),
	city: z.string().trim().max(120).nullable().default(null),
	urgency: z.string().trim().max(120).nullable().default(null),
	currentProvider: z.string().trim().max(120).nullable().default(null),
	budgetMad: z.number().int().min(0).max(1_000_000).nullable().default(null),
	intent: z.string().trim().max(120).nullable().default(null),
	notes: z.string().trim().max(4000).nullable().default(null),
	eligibility: z
		.enum(["FIBRE", "ADSL", "BOX_4G", "NOT_ELIGIBLE"])
		.nullable()
		.default(null),
	temperature: z.enum(["HOT", "WARM", "COLD"]).nullable().default(null),
	qualified: z.boolean().nullable().default(null),
	score: z.number().int().min(0).max(100).nullable().default(null),
	scoreSource: z.string().trim().max(120).nullable().default(null),
});

export const qualificationOutput = z.object({
	id: z.string(),
	contactId: z.string(),
	dealId: z.string().nullable(),
	need: z.string().nullable(),
	eligibility: z.string().nullable(),
	temperature: z.string().nullable(),
	qualified: z.boolean().nullable(),
	completedAt: z.date().nullable(),
});

export const qualificationUpdateInput = z.object({
	id: z.string().min(1),
	need: z.enum(["INTERNET", "MOBILE", "BOX"]).nullish(),
	productInterest: z
		.enum([
			"FIBRE",
			"ADSL",
			"DAR_BOX",
			"FORFAIT_MOBILE",
			"FLOTTE_MOBILE",
			"LIGNE_FIXE",
		])
		.nullish(),
	address: z.string().trim().max(300).nullish(),
	city: z.string().trim().max(120).nullish(),
	urgency: z.string().trim().max(120).nullish(),
	currentProvider: z.string().trim().max(120).nullish(),
	budgetMad: z.number().int().min(0).max(1_000_000).nullish(),
	intent: z.string().trim().max(120).nullish(),
	notes: z.string().trim().max(4000).nullish(),
	eligibility: z.enum(["FIBRE", "ADSL", "BOX_4G", "NOT_ELIGIBLE"]).nullish(),
	temperature: z.enum(["HOT", "WARM", "COLD"]).nullish(),
	qualified: z.boolean().nullish(),
	score: z.number().int().min(0).max(100).nullish(),
	scoreSource: z.string().trim().max(120).nullish(),
});

export const qualificationGetInput = z.object({
	id: z.string().min(1),
});

export const qualificationCompleteInput = z.object({
	id: z.string().min(1),
	ownerId: z.string().min(1),
});

export type QualificationSaveInput = z.infer<typeof qualificationSaveInput>;
export type Qualification = z.infer<typeof qualificationOutput>;
export type QualificationUpdateInput = z.infer<typeof qualificationUpdateInput>;
