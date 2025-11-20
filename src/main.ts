import multipart from '@fastify/multipart';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { AppModule } from '@/src/app.module';
import { ContextLoggerService } from '@/src/contexts/shared/contextLogger.service';

async function bootstrap() {
	const app = await NestFactory.create<NestFastifyApplication>(
		AppModule,
		new FastifyAdapter(),
	);

	const configService = app.get(ConfigService);
	const port = configService.get<string>('PORT', '3000');

	// Configurar CORS para permitir el frontend en localhost:4200
	app.enableCors({
		origin: ['http://localhost:4200'],
		methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
		credentials: true,
	});

	// Configurar multipart para manejar archivos
	await app.register(multipart, {
		limits: {
			fileSize: 2 * 1024 * 1024, // 2MB
		},
	});

	// Configurar validación global con class-validator
	// forbidNonWhitelisted en false para permitir campos adicionales en multipart
	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true,
			forbidNonWhitelisted: false,
			transform: true,
			transformOptions: {
				enableImplicitConversion: true,
			},
		}),
	);

	// Configurar Swagger/OpenAPI
	const config = new DocumentBuilder()
		.setTitle('Digital Platform API')
		.setDescription(
			'API para gestionar la carga y procesamiento de candidatos desde archivos Excel',
		)
		.setVersion('1.0')
		.addTag('candidates', 'Endpoints relacionados con candidatos')
		.addTag('health', 'Endpoints de health check')
		.build();

	const document = SwaggerModule.createDocument(app, config);
	SwaggerModule.setup('api/docs', app, document);

	await app.listen(port, '0.0.0.0');

	const loggerService = app.get(ContextLoggerService);
	const logger = loggerService.createLogger('app');
	logger.log(`App is ready and listening on port ${port} 🚀`);
	logger.log(`Swagger documentation available at http://localhost:${port}/api/docs`);
}

bootstrap().catch(handleError);

function handleError(error: unknown) {
	// eslint-disable-next-line no-console
	console.error(error);
	// eslint-disable-next-line unicorn/no-process-exit
	process.exit(1);
}

process.on('uncaughtException', handleError);
