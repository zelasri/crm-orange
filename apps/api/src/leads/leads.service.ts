import type { Db, LifecycleStatus } from "@crm/db";
import { normaliseMoroccanPhone } from "@crm/validation";
import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { InjectDatabase } from "../database/database.constants";
import type { LeadCaptureInput, LeadContact } from "./leads.contracts";

@Injectable()
export class LeadsService {
	constructor(@InjectDatabase() private readonly db: Db) {}

	async capture(input: LeadCaptureInput): Promise<LeadContact> {
		const phoneE164 = normaliseMoroccanPhone(input.phone);

		if (!phoneE164) {
			throw new BadRequestException("Ce numéro n'est pas un numéro marocain.");
		}

		const existing = await this.db.contact.findFirst({
			where: { phoneE164 },
			orderBy: { createdAt: "asc" },
		});

		if (existing) {
			const updated = await this.db.contact.update({
				where: { id: existing.id },
				data: {
					email: existing.email ?? input.email,
					customerType: existing.customerType ?? input.customerType,
					leadSource: existing.leadSource ?? input.source,
				},
			});

			return this.serialize(updated);
		}

		const created = await this.db.contact.create({
			data: {
				firstName: input.firstName,
				lastName: input.lastName,
				phone: input.phone,
				phoneE164,
				email: input.email,
				customerType: input.customerType,
				leadSource: input.source,
				ownerId: input.ownerId,
			},
		});

		return this.serialize(created);
	}

	async setLifecycle(
		contactId: string,
		status: LifecycleStatus,
	): Promise<LeadContact> {
		const exists = await this.db.contact.findUnique({
			where: { id: contactId },
			select: { id: true },
		});

		if (!exists) throw new NotFoundException("Ce contact n'existe pas.");

		const updated = await this.db.contact.update({
			where: { id: contactId },
			data: { lifecycleStatus: status },
		});

		return this.serialize(updated);
	}

	private serialize(row: {
		id: string;
		firstName: string;
		lastName: string | null;
		phoneE164: string | null;
		email: string | null;
		lifecycleStatus: LeadContact["lifecycleStatus"];
		customerType: LeadContact["customerType"];
		leadSource: LeadContact["leadSource"];
	}): LeadContact {
		return {
			id: row.id,
			firstName: row.firstName,
			lastName: row.lastName,
			phoneE164: row.phoneE164,
			email: row.email,
			lifecycleStatus: row.lifecycleStatus,
			customerType: row.customerType,
			leadSource: row.leadSource,
		};
	}
}
