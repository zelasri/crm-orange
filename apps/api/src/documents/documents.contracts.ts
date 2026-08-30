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
	dealId: z.string().nullable(),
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

export const identityDocumentTypes = ["CIN_RECTO", "CIN_VERSO"] as const;

export const documentUploadInput = z.object({
	contactId: z.string().min(1),
	dealId: z.string().min(1).nullable().default(null),
	type: documentType,
	mimeType: z.enum([
		"image/jpeg",
		"image/png",
		"image/webp",
		"application/pdf",
	]),
	contentBase64: z
		.string()
		.min(1)
		.max(8_000_000)
		.regex(
			/^(?:[A-Za-z\d+/]{4})*(?:[A-Za-z\d+/]{2}==|[A-Za-z\d+/]{3}=)?$/,
			"contentBase64 doit être du base64 valide.",
		),
	extractedData: z.record(z.string(), z.json()).nullable().default(null),
	extractionSource: z.string().trim().max(120).nullable().default(null),
});

export const uploadedDocumentOutput = z.object({
	id: z.string(),
	contactId: z.string().nullable(),
	dealId: z.string().nullable(),
	type: documentType,
	status: documentStatus,
	fileSizeBytes: z.number().nullable(),
	extractedData: z.json().nullable(),
});

export const dossierOutput = z.object({
	dealId: z.string(),
	complete: z.boolean(),
	missing: z.array(documentType),
});

export type SubscriptionDocument = z.infer<typeof documentOutput>;
export type Dossier = z.infer<typeof dossierOutput>;
export type DocumentUploadInput = z.infer<typeof documentUploadInput>;
export type UploadedDocument = z.infer<typeof uploadedDocumentOutput>;
