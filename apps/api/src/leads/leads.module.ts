import { Module } from "@nestjs/common";
import { TrpcModule } from "../trpc/trpc.module";
import { LeadsRouter } from "./leads.router";
import { LeadsService } from "./leads.service";

@Module({
	imports: [TrpcModule],
	providers: [LeadsService, LeadsRouter],
	exports: [LeadsService],
})
export class LeadsModule {}
