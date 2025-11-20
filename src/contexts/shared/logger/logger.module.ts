import { Global, Module } from '@nestjs/common';

import { ContextLoggerService } from '@/src/contexts/shared/contextLogger.service';

@Global()
@Module({
	providers: [ContextLoggerService],
	exports: [ContextLoggerService],
})

// eslint-disable-next-line @typescript-eslint/no-extraneous-class
export class LoggerModule {}
