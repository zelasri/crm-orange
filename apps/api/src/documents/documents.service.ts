import type { Db } from "@crm/db";
import { requiredSubscriptionDocuments } from "@crm/validation";
import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectDatabase } from "../database/database.constants";
import type { Dossier, SubscriptionDocument } from "./documents.contracts";

@Injectable()
export class DocumentsService {
	constructor(@InjectDatabase() private readonly db: Db) {}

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
				where: { dealId: document.dealId, status: { not: "VALIDATED" } },
				select: { type: true },
			});

			if (outstanding.length === 0) {
				await tx.deal.update({
					where: { id: document.dealId },
					data: {
						stage: "DECISION_MAKER_BOUGHT_IN",
						stageChangedAt: new Date(),
					},
				});
			}

			return {
				dealId: document.dealId,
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
