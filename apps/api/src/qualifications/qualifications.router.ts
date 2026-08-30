import { Inject } from "@nestjs/common";
import { Input, Mutation, Router, UseMiddlewares } from "nestjs-trpc";
import type { z } from "zod";
import { AuthMiddleware } from "../trpc/middlewares/auth.middleware";
import { restMeta } from "../trpc/openapi";
import {
	qualificationCompleteInput,
	qualificationOutput,
	qualificationSaveInput,
	qualificationUpdateInput,
} from "./qualifications.contracts";
import { QualificationsService } from "./qualifications.service";

@Router({ alias: "qualifications" })
@UseMiddlewares(AuthMiddleware)
export class QualificationsRouter {
	constructor(
		@Inject(QualificationsService)
		private readonly qualifications: QualificationsService,
	) {}

	@Mutation({
		input: qualificationSaveInput,
		output: qualificationOutput,
		meta: restMeta("POST", "/qualifications", ["Qualifications"]),
	})
	async save(@Input() input: z.infer<typeof qualificationSaveInput>) {
		return this.qualifications.save(input);
	}

	@Mutation({
		input: qualificationUpdateInput,
		output: qualificationOutput,
		meta: restMeta("POST", "/qualifications/update", ["Qualifications"]),
	})
	async update(@Input() input: z.infer<typeof qualificationUpdateInput>) {
		return this.qualifications.update(input);
	}

	@Mutation({
		input: qualificationCompleteInput,
		output: qualificationOutput,
		meta: restMeta("POST", "/qualifications/complete", ["Qualifications"]),
	})
	async complete(@Input() input: z.infer<typeof qualificationCompleteInput>) {
		return this.qualifications.complete(input.id, input.ownerId);
	}
}
