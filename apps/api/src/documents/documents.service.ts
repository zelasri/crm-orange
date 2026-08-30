import type { Db } from "@crm/db";
import { requiredSubscriptionDocuments } from "@crm/validation";
import {
	ForbiddenException,
	Injectable,
	NotFoundException,
	PayloadTooLargeException,
} from "@nestjs/common";
import { ConsentsService } from "../consents/consents.service";
import { InjectDatabase } from "../database/database.constants";
import type {
	DocumentUploadInput,
	Dossier,
	SubscriptionDocument,
	UploadedDocument,
} from "./documents.contracts";
import { identityDocumentTypes } from "./documents.contracts";

const MAX_FILE_BYTES = 5 * 1024 * 1024;

@Injectable()
export class DocumentsService {
	constructor(
		@InjectDatabase() private readonly db: Db,
		private readonly consents: ConsentsService,
	) {}

	async upload(input: DocumentUploadInput): Promise<UploadedDocument> {
		const identity = (identityDocumentTypes as readonly string[]).includes(
			input.type,
		);

		if (identity) {
			const allowed = await this.consents.allows(
				input.contactId,
				"ID_DOCUMENT",
			);

			if (!allowed) {
				throw new ForbiddenException(
					"Cette personne n'a pas consenti à la conservation de sa pièce d'identité.",
				);
			}
		}

		const bytes = Buffer.from(input.contentBase64, "base64");

		if (bytes.byteLength === 0) {
			throw new PayloadTooLargeException("Le fichier est vide.");
		}

		if (bytes.byteLength > MAX_FILE_BYTES) {
			throw new PayloadTooLargeException(
				"Le fichier dépasse 5 Mo. Demandez une photo plus légère.",
			);
		}

		const existing = await this.db.subscriptionDocument.findFirst({
			where: {
				contactId: input.contactId,
				type: input.type,
				dealId: input.dealId,
			},
			select: { id: true },
		});

		const data = {
			contactId: input.contactId,
			dealId: input.dealId,
			type: input.type,
			status: "RECEIVED" as const,
			fileData: bytes,
			fileMimeType: input.mimeType,
			fileSizeBytes: bytes.byteLength,
			extractedData: input.extractedData ?? undefined,
			extractedAt: input.extractedData ? new Date() : null,
			extractionSource: input.extractionSource ?? undefined,
			rejectedReason: null,
		};

		const row = existing
			? await this.db.subscriptionDocument.update({
					where: { id: existing.id },
					data,
					select: this.uploadedSelect,
				})
			: await this.db.subscriptionDocument.create({
					data,
					select: this.uploadedSelect,
				});

		return row as UploadedDocument;
	}

	private readonly uploadedSelect = {
		id: true,
		contactId: true,
		dealId: true,
		type: true,
		status: true,
		fileSizeBytes: true,
		extractedData: true,
	} as const;

	async list(dealId: string): Promise<SubscriptionDocument[]> {
		return this.db.subscriptionDocument.findMany({
			where: { dealId },
			orderBy: { type: "asc" },
			select: {
				id: true,
				dealId: true,
				type: true,
				status: true,
				fileUrl: true,
				rejectedReason: true,
			},
		});
	}

	async receive(id: string, fileUrl: string): Promise<SubscriptionDocument> {
		await this.require(id);

		return this.db.subscriptionDocument.update({
			where: { id },
			data: { status: "RECEIVED", fileUrl, rejectedReason: null },
			select: {
				id: true,
				dealId: true,
				type: true,
				status: true,
				fileUrl: true,
				rejectedReason: true,
			},
		});
	}

	async validate(id: string): Promise<Dossier> {
		const document = await this.require(id);

		if (!document.dealId) {
			throw new NotFoundException(
				"Ce document n'est rattaché à aucune opportunité.",
			);
		}

		const dealId = document.dealId;

		return this.db.$transaction(async (tx) => {
			await tx.subscriptionDocument.update({
				where: { id },
				data: {
					status: "VALIDATED",
					validatedAt: new Date(),
					rejectedReason: null,
				},
			});

			const outstanding = await tx.subscriptionDocument.findMany({
				where: { dealId, status: { not: "VALIDATED" } },
				select: { type: true },
			});

			if (outstanding.length === 0) {
				await tx.deal.update({
					where: { id: dealId },
					data: {
						stage: "DECISION_MAKER_BOUGHT_IN",
						stageChangedAt: new Date(),
					},
				});
			}

			return {
				dealId,
				complete: outstanding.length === 0,
				missing: outstanding.map((row) => row.type),
			};
		});
	}

	async reject(id: string, reason: string): Promise<SubscriptionDocument> {
		await this.require(id);

		return this.db.subscriptionDocument.update({
			where: { id },
			data: { status: "REJECTED", rejectedReason: reason },
			select: {
				id: true,
				dealId: true,
				type: true,
				status: true,
				fileUrl: true,
				rejectedReason: true,
			},
		});
	}

	async dossier(dealId: string): Promise<Dossier> {
		const outstanding = await this.db.subscriptionDocument.findMany({
			where: { dealId, status: { not: "VALIDATED" } },
			select: { type: true },
			orderBy: { type: "asc" },
		});

		return {
			dealId,
			complete: outstanding.length === 0,
			missing: outstanding.map((row) => row.type),
		};
	}

	static requiredFor(customerType: "B2C" | "B2B") {
		return requiredSubscriptionDocuments(customerType);
	}

	private async require(id: string) {
		const document = await this.db.subscriptionDocument.findUnique({
			where: { id },
			select: { id: true, dealId: true },
		});

		if (!document) throw new NotFoundException("Ce document n'existe pas.");

		return document;
	}
}
