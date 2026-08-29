import { Module } from "@nestjs/common";
import { TrpcModule } from "../trpc/trpc.module";
import { LeadsService } from "./leads.service";

@Module({
	imports: [TrpcModule],
	providers: [LeadsService],
	exports: [LeadsService],
})
export class LeadsModule {}
