import multipart from '@fastify/multipart';
import { ValidationPipe } from '@nestjs/common';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { Test, TestingModule } from '@nestjs/testing';
import * as nock from 'nock';
import request from 'supertest';
import * as XLSX from 'xlsx';

import { AppModule } from '@/src/app.module';

/**
 * Helper para crear un buffer de Excel
 */
const createExcelBuffer = (data: Record<string, unknown>[]): Buffer => {
	const worksheet = XLSX.utils.json_to_sheet(data);
	const workbook = XLSX.utils.book_new();
	XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
	return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;
};

describe('Candidates (E2E)', () => {
	let app: NestFastifyApplication;

	beforeAll(async () => {
		const moduleFixture: TestingModule = await Test.createTestingModule({
			imports: [AppModule],
		}).compile();

		app = moduleFixture.createNestApplication<NestFastifyApplication>(
			new FastifyAdapter(),
		);

		// Configurar multipart para manejar archivos
		await app.register(multipart, {
			limits: {
				fileSize: 2 * 1024 * 1024,
			},
		});

		// Configurar validación global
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

		await app.init();
		await app.getHttpAdapter().getInstance().ready();
		nock.disableNetConnect();
		nock.enableNetConnect('127.0.0.1');
	});

	afterEach(() => {
		nock.cleanAll();
	});

	afterAll(async () => {
		await app.close();
		nock.enableNetConnect();
	});

	describe('/POST api/candidates/upload', () => {
		it('debería subir un candidato correctamente con datos válidos', async () => {
			const excelBuffer = createExcelBuffer([
				{
					Seniority: 'senior',
					Years: 5,
					Availability: true,
				},
			]);

			const response = await request(app.getHttpServer())
				.post('/api/candidates/upload')
				.field('name', 'Juan')
				.field('surname', 'Pérez')
				.attach('file', excelBuffer, 'candidate.xlsx');

			expect(response.status).toBe(201);
			expect(response.body).toEqual({
				name: 'Juan',
				surname: 'Pérez',
				seniority: 'senior',
				years: 5,
				availability: true,
			});
		});

		it('debería procesar correctamente un candidato junior', async () => {
			const excelBuffer = createExcelBuffer([
				{
					Seniority: 'junior',
					Years: 1,
					Availability: false,
				},
			]);

			const response = await request(app.getHttpServer())
				.post('/api/candidates/upload')
				.field('name', 'Ana')
				.field('surname', 'García')
				.attach('file', excelBuffer, 'candidate.xlsx');

			expect(response.status).toBe(201);
			expect(response.body).toEqual({
				name: 'Ana',
				surname: 'García',
				seniority: 'junior',
				years: 1,
				availability: false,
			});
		});

		it('debería retornar 400 si falta el campo name', async () => {
			const excelBuffer = createExcelBuffer([
				{
					Seniority: 'senior',
					Years: 5,
					Availability: true,
				},
			]);

			const response = await request(app.getHttpServer())
				.post('/api/candidates/upload')
				.field('surname', 'Pérez')
				.attach('file', excelBuffer, 'candidate.xlsx');

			expect(response.status).toBe(400);
		});

		it('debería retornar 400 si falta el campo surname', async () => {
			const excelBuffer = createExcelBuffer([
				{
					Seniority: 'senior',
					Years: 5,
					Availability: true,
				},
			]);

			const response = await request(app.getHttpServer())
				.post('/api/candidates/upload')
				.field('name', 'Juan')
				.attach('file', excelBuffer, 'candidate.xlsx');

			expect(response.status).toBe(400);
		});

		it('debería retornar 400 si falta el archivo', async () => {
			const response = await request(app.getHttpServer())
				.post('/api/candidates/upload')
				.field('name', 'Juan')
				.field('surname', 'Pérez');

			expect(response.status).toBe(400);
			expect(response.body.message).toContain('Debe proporcionar un archivo Excel');
		});

		it('debería retornar 400 si el Excel tiene más de 1 fila', async () => {
			const excelBuffer = createExcelBuffer([
				{
					Seniority: 'senior',
					Years: 5,
					Availability: true,
				},
				{
					Seniority: 'junior',
					Years: 2,
					Availability: false,
				},
			]);

			const response = await request(app.getHttpServer())
				.post('/api/candidates/upload')
				.field('name', 'Juan')
				.field('surname', 'Pérez')
				.attach('file', excelBuffer, 'candidate.xlsx');

			expect(response.status).toBe(400);
			expect(response.body.message).toContain('exactamente 1 fila');
		});

		it('debería retornar 400 si el Excel no tiene filas', async () => {
			const excelBuffer = createExcelBuffer([]);

			const response = await request(app.getHttpServer())
				.post('/api/candidates/upload')
				.field('name', 'Juan')
				.field('surname', 'Pérez')
				.attach('file', excelBuffer, 'candidate.xlsx');

			expect(response.status).toBe(400);
			expect(response.body.message).toContain('al menos 1 fila');
		});

		it('debería retornar 400 si falta la columna Seniority', async () => {
			const excelBuffer = createExcelBuffer([
				{
					Years: 5,
					Availability: true,
				},
			]);

			const response = await request(app.getHttpServer())
				.post('/api/candidates/upload')
				.field('name', 'Juan')
				.field('surname', 'Pérez')
				.attach('file', excelBuffer, 'candidate.xlsx');

			expect(response.status).toBe(400);
			expect(response.body.message).toContain('Seniority');
		});

		it('debería retornar 400 si Seniority no es junior o senior', async () => {
			const excelBuffer = createExcelBuffer([
				{
					Seniority: 'middle',
					Years: 3,
					Availability: true,
				},
			]);

			const response = await request(app.getHttpServer())
				.post('/api/candidates/upload')
				.field('name', 'Juan')
				.field('surname', 'Pérez')
				.attach('file', excelBuffer, 'candidate.xlsx');

			expect(response.status).toBe(400);
			expect(response.body.message).toContain('junior" o "senior');
		});
	});
});
