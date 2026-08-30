import { Module } from "@nestjs/common";
import { TrpcModule } from "../trpc/trpc.module";
import { QualificationsRouter } from "./qualifications.router";
import { QualificationsService } from "./qualifications.service";

@Module({
	imports: [TrpcModule],
	providers: [QualificationsService, QualificationsRouter],
	exports: [QualificationsService],
})
export class QualificationsModule {}
