import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';

import { HealthModule } from '@/src/health/health.module';
import { CandidatesModule } from '@/contexts/candidates/candidates.module';
import { LoggerModule } from '@/shared/logger/logger.module';

@Module({
	imports: [
		LoggerModule,
		HealthModule,
		CandidatesModule,
		ScheduleModule.forRoot(),
		ConfigModule.forRoot({ isGlobal: true, cache: true }),
	],
	providers: [],
	exports: [],
})

// eslint-disable-next-line @typescript-eslint/no-extraneous-class
export class AppModule {}
