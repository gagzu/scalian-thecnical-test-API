import { Controller, Get, HttpCode } from '@nestjs/common';

import { ContextLoggerService } from '@/src/contexts/shared/contextLogger.service';

@Controller('health')
export class HealthController {
	private readonly logger;

	constructor(private readonly contextLoggerService: ContextLoggerService) {
		this.logger = this.contextLoggerService.createLogger(HealthController.name);
	}

	@Get()
	@HttpCode(200)
	run() {
		this.logger.log('¡Health endpoint called!');
		return { status: 'ok' };
	}
}
