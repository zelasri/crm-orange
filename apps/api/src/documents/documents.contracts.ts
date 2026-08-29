import { z } from "zod";

export const documentType = z.enum([
	"CIN_RECTO",
	"CIN_VERSO",
	"RIB",
	"REGISTRE_COMMERCE",
	"ICE_ATTESTATION",
	"CONTRACT_SIGNED",
	"OTHER",
]);

export const documentStatus = z.enum([
	"REQUIRED",
	"RECEIVED",
	"VALIDATED",
	"REJECTED",
]);

export const documentOutput = z.object({
	id: z.string(),
	dealId: z.string(),
	type: documentType,
	status: documentStatus,
	fileUrl: z.string().nullable(),
	rejectedReason: z.string().nullable(),
});

export const documentListInput = z.object({ dealId: z.string().min(1) });

export const documentReceiveInput = z.object({
	id: z.string().min(1),
	fileUrl: z.string().min(1).max(2000),
});

export const documentValidateInput = z.object({ id: z.string().min(1) });

export const documentRejectInput = z.object({
	id: z.string().min(1),
	reason: z.string().trim().min(1).max(300),
});

export const dossierOutput = z.object({
	dealId: z.string(),
	complete: z.boolean(),
	missing: z.array(documentType),
});

export type SubscriptionDocument = z.infer<typeof documentOutput>;
export type Dossier = z.infer<typeof dossierOutput>;
