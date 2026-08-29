import { Inject } from "@nestjs/common";
import { Input, Mutation, Router, UseMiddlewares } from "nestjs-trpc";
import { z } from "zod";
import { AuthMiddleware } from "../trpc/middlewares/auth.middleware";
import { restMeta } from "../trpc/openapi";
import {
	leadCaptureInput,
	leadContactOutput,
	lifecycleStatus,
} from "./leads.contracts";
import { LeadsService } from "./leads.service";

const lifecycleInput = z.object({
	contactId: z.string().min(1),
	status: lifecycleStatus,
});

@Router({ alias: "leads" })
@UseMiddlewares(AuthMiddleware)
export class LeadsRouter {
	constructor(@Inject(LeadsService) private readonly leads: LeadsService) {}

	@Mutation({
		input: leadCaptureInput,
		output: leadContactOutput,
		meta: restMeta("POST", "/leads", ["Leads"]),
	})
	async capture(@Input() input: z.infer<typeof leadCaptureInput>) {
		return this.leads.capture(input);
	}

	@Mutation({
		input: lifecycleInput,
		output: leadContactOutput,
		meta: restMeta("POST", "/leads/lifecycle", ["Leads"]),
	})
	async setLifecycle(@Input() input: z.infer<typeof lifecycleInput>) {
		return this.leads.setLifecycle(input.contactId, input.status);
	}
}
