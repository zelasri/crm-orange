import { Inject } from "@nestjs/common";
import { Input, Mutation, Query, Router, UseMiddlewares } from "nestjs-trpc";
import { z } from "zod";
import { AuthMiddleware } from "../trpc/middlewares/auth.middleware";
import { restMeta } from "../trpc/openapi";
import {
	documentListInput,
	documentOutput,
	documentReceiveInput,
	documentRejectInput,
	documentUploadInput,
	documentValidateInput,
	dossierOutput,
	uploadedDocumentOutput,
} from "./documents.contracts";
import { DocumentsService } from "./documents.service";

@Router({ alias: "documents" })
@UseMiddlewares(AuthMiddleware)
export class DocumentsRouter {
	constructor(
		@Inject(DocumentsService) private readonly documents: DocumentsService,
	) {}

	@Query({
		input: documentListInput,
		output: z.array(documentOutput),
		meta: restMeta("GET", "/documents", ["Documents"]),
	})
	async list(@Input("dealId") dealId: string) {
		return this.documents.list(dealId);
	}

	@Query({
		input: documentListInput,
		output: dossierOutput,
		meta: restMeta("GET", "/documents/dossier", ["Documents"]),
	})
	async dossier(@Input("dealId") dealId: string) {
		return this.documents.dossier(dealId);
	}

	@Mutation({
		input: documentUploadInput,
		output: uploadedDocumentOutput,
		meta: restMeta("POST", "/documents/upload", ["Documents"]),
	})
	async upload(@Input() input: z.infer<typeof documentUploadInput>) {
		return this.documents.upload(input);
	}

	@Mutation({
		input: documentReceiveInput,
		output: documentOutput,
		meta: restMeta("POST", "/documents/receive", ["Documents"]),
	})
	async receive(@Input() input: z.infer<typeof documentReceiveInput>) {
		return this.documents.receive(input.id, input.fileUrl);
	}

	@Mutation({
		input: documentValidateInput,
		output: dossierOutput,
		meta: restMeta("POST", "/documents/validate", ["Documents"]),
	})
	async validate(@Input("id") id: string) {
		return this.documents.validate(id);
	}

	@Mutation({
		input: documentRejectInput,
		output: documentOutput,
		meta: restMeta("POST", "/documents/reject", ["Documents"]),
	})
	async reject(@Input() input: z.infer<typeof documentRejectInput>) {
		return this.documents.reject(input.id, input.reason);
	}
}
