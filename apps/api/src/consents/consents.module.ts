import { Module } from "@nestjs/common";
import { TrpcModule } from "../trpc/trpc.module";
import { ConsentsRouter } from "./consents.router";
import { ConsentsService } from "./consents.service";

@Module({
	imports: [TrpcModule],
	providers: [ConsentsService, ConsentsRouter],
	exports: [ConsentsService],
})
export class ConsentsModule {}
