import { Inject } from "@nestjs/common";
import { Input, Mutation, Query, Router, UseMiddlewares } from "nestjs-trpc";
import { z } from "zod";
import { AuthMiddleware } from "../trpc/middlewares/auth.middleware";
import { restMeta } from "../trpc/openapi";
import {
	consentListInput,
	consentOutput,
	consentRecordInput,
} from "./consents.contracts";
import { ConsentsService } from "./consents.service";

@Router({ alias: "consents" })
@UseMiddlewares(AuthMiddleware)
export class ConsentsRouter {
	constructor(
		@Inject(ConsentsService) private readonly consents: ConsentsService,
	) {}

	@Query({
		input: consentListInput,
		output: z.array(consentOutput),
		meta: restMeta("GET", "/consents", ["Consents"]),
	})
	async list(@Input("contactId") contactId: string) {
		return this.consents.list(contactId);
	}

	@Mutation({
		input: consentRecordInput,
		output: consentOutput,
		meta: restMeta("POST", "/consents", ["Consents"]),
	})
	async record(@Input() input: z.infer<typeof consentRecordInput>) {
		return this.consents.record(input);
	}
}
