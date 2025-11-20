import { Module } from '@nestjs/common';

import { HealthController } from './api/health.controller';

@Module({
	controllers: [HealthController],
})

// eslint-disable-next-line @typescript-eslint/no-extraneous-class
export class HealthModule {}
