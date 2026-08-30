import type { Db } from "@crm/db";
import { readReportingCurrency } from "@crm/db/settings";
import { requiredSubscriptionDocuments } from "@crm/validation";
import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { InjectDatabase } from "../database/database.constants";
import type {
	Qualification,
	QualificationSaveInput,
	QualificationUpdateInput,
} from "./qualifications.contracts";

export const INDIVIDUALS_COMPANY_ID = "company-particuliers";

@Injectable()
export class QualificationsService {
	constructor(@InjectDatabase() private readonly db: Db) {}

	async save(input: QualificationSaveInput): Promise<Qualification> {
		const row = await this.db.qualification.create({ data: input });
		return this.serialize(row);
	}

	async get(id: string): Promise<Qualification> {
		const row = await this.db.qualification.findUnique({ where: { id } });

		if (!row) throw new NotFoundException("Cette qualification n'existe pas.");

		return this.serialize(row);
	}

	async update(input: QualificationUpdateInput): Promise<Qualification> {
		const { id, ...fields } = input;

		const exists = await this.db.qualification.findUnique({
			where: { id },
			select: { completedAt: true },
		});

		if (!exists)
			throw new NotFoundException("Cette qualification n'existe pas.");

		if (exists.completedAt) {
			throw new BadRequestException(
				"Cette qualification est terminée et ne peut plus changer.",
			);
		}

		const data = Object.fromEntries(
			Object.entries(fields).filter(([, value]) => value !== undefined),
		);

		const row = await this.db.qualification.update({ where: { id }, data });

		return this.serialize(row);
	}

	async complete(id: string, ownerId: string): Promise<Qualification> {
		const row = await this.db.qualification.findUnique({ where: { id } });

		if (!row) throw new NotFoundException("Cette qualification n'existe pas.");

		if (!row.need) {
			throw new BadRequestException(
				"Une qualification sans besoin ne peut pas être terminée.",
			);
		}

		const completedAt = new Date();

		if (row.eligibility === "NOT_ELIGIBLE") {
			const closed = await this.db.$transaction(async (tx) => {
				await tx.contact.update({
					where: { id: row.contactId },
					data: { lifecycleStatus: "LOST" },
				});

				return tx.qualification.update({
					where: { id },
					data: { completedAt },
				});
			});

			return this.serialize(closed);
		}

		const contact = await this.db.contact.findUnique({
			where: { id: row.contactId },
			select: { firstName: true, lastName: true, companyId: true },
		});

		if (!contact) throw new NotFoundException("Ce contact n'existe pas.");

		const currency = await readReportingCurrency(this.db);

		const updated = await this.db.$transaction(async (tx) => {
			let companyId = contact.companyId;

			if (row.customerType !== "B2B" || !companyId) {
				const company = await tx.company.upsert({
					where: { id: INDIVIDUALS_COMPANY_ID },
					create: { id: INDIVIDUALS_COMPANY_ID, name: "Particuliers" },
					update: {},
					select: { id: true },
				});

				companyId = company.id;
			}

			const name = `${contact.firstName} ${contact.lastName ?? ""} — ${row.need}`;

			const deal = await tx.deal.create({
				data: {
					name: name.replace(/\s+/g, " ").trim(),
					companyId,
					ownerId,
					currency,
					contacts: { create: { contactId: row.contactId } },
				},
				select: { id: true },
			});

			await tx.subscriptionDocument.createMany({
				data: requiredSubscriptionDocuments(row.customerType).map((type) => ({
					dealId: deal.id,
					type,
				})),
			});

			await tx.contact.update({
				where: { id: row.contactId },
				data: { lifecycleStatus: "QUALIFIED" },
			});

			return tx.qualification.update({
				where: { id },
				data: { dealId: deal.id, completedAt },
			});
		});

		return this.serialize(updated);
	}

	private serialize(row: {
		id: string;
		contactId: string;
		dealId: string | null;
		need: string | null;
		eligibility: string | null;
		temperature: string | null;
		qualified: boolean | null;
		completedAt: Date | null;
	}): Qualification {
		return {
			id: row.id,
			contactId: row.contactId,
			dealId: row.dealId,
			need: row.need,
			eligibility: row.eligibility,
			temperature: row.temperature,
			qualified: row.qualified,
			completedAt: row.completedAt,
		};
	}
}
