import { Module } from "@nestjs/common";
import { ConsentsModule } from "../consents/consents.module";
import { TrpcModule } from "../trpc/trpc.module";
import { DocumentsRouter } from "./documents.router";
import { DocumentsService } from "./documents.service";

@Module({
	imports: [TrpcModule, ConsentsModule],
	providers: [DocumentsService, DocumentsRouter],
	exports: [DocumentsService],
})
export class DocumentsModule {}
