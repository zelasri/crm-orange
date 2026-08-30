import type { Db } from "@crm/db";
import { Injectable } from "@nestjs/common";
import { InjectDatabase } from "../database/database.constants";
import type {
	Consent,
	ConsentPurpose,
	ConsentRecordInput,
} from "./consents.contracts";

@Injectable()
export class ConsentsService {
	constructor(@InjectDatabase() private readonly db: Db) {}

	async record(input: ConsentRecordInput): Promise<Consent> {
		const now = new Date();

		const row = await this.db.contactConsent.upsert({
			where: {
				contactId_purpose: {
					contactId: input.contactId,
					purpose: input.purpose,
				},
			},
			create: {
				contactId: input.contactId,
				purpose: input.purpose,
				grantedAt: input.granted ? now : null,
				revokedAt: input.granted ? null : now,
				source: input.source,
				evidence: input.evidence ?? undefined,
			},
			update: {
				grantedAt: input.granted ? now : null,
				revokedAt: input.granted ? null : now,
				source: input.source,
				evidence: input.evidence ?? undefined,
			},
		});

		return this.serialize(row);
	}

	async list(contactId: string): Promise<Consent[]> {
		const rows = await this.db.contactConsent.findMany({
			where: { contactId },
			orderBy: { purpose: "asc" },
		});

		return rows.map((row) => this.serialize(row));
	}

	async allows(contactId: string, purpose: ConsentPurpose): Promise<boolean> {
		const row = await this.db.contactConsent.findUnique({
			where: { contactId_purpose: { contactId, purpose } },
			select: { grantedAt: true, revokedAt: true },
		});

		return row?.grantedAt !== null && row?.revokedAt === null;
	}

	private serialize(row: {
		id: string;
		contactId: string;
		purpose: Consent["purpose"];
		grantedAt: Date | null;
		revokedAt: Date | null;
		source: string;
	}): Consent {
		return {
			id: row.id,
			contactId: row.contactId,
			purpose: row.purpose,
			grantedAt: row.grantedAt,
			revokedAt: row.revokedAt,
			source: row.source,
		};
	}
}
