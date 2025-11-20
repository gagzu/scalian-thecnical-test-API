import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import * as XLSX from 'xlsx';

import { ExcelParserService } from '@/contexts/candidates/application/services/excel-parser.service';

describe('ExcelParserService', () => {
	let service: ExcelParserService;

	beforeEach(() => {
		service = new ExcelParserService();
	});

	describe('parseExcel', () => {
		it('debería parsear correctamente un Excel válido con una fila', () => {
			const worksheet = XLSX.utils.json_to_sheet([
				{
					Seniority: 'senior',
					Years: 5,
					Availability: true,
				},
			]);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

			const result = service.parseExcel(buffer);

			expect(result).toEqual({
				seniority: 'senior',
				years: 5,
				availability: true,
			});
		});

		it('debería parsear correctamente con seniority "junior"', () => {
			const worksheet = XLSX.utils.json_to_sheet([
				{
					Seniority: 'junior',
					Years: 2,
					Availability: false,
				},
			]);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

			const result = service.parseExcel(buffer);

			expect(result).toEqual({
				seniority: 'junior',
				years: 2,
				availability: false,
			});
		});

		it('debería interpretar availability como true con valor "yes"', () => {
			const worksheet = XLSX.utils.json_to_sheet([
				{
					Seniority: 'senior',
					Years: 3,
					Availability: 'yes',
				},
			]);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

			const result = service.parseExcel(buffer);

			expect(result.availability).toBe(true);
		});

		it('debería interpretar availability como false con valor "no"', () => {
			const worksheet = XLSX.utils.json_to_sheet([
				{
					Seniority: 'junior',
					Years: 1,
					Availability: 'no',
				},
			]);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

			const result = service.parseExcel(buffer);

			expect(result.availability).toBe(false);
		});

		it('debería interpretar availability con valor numérico 1 como true', () => {
			const worksheet = XLSX.utils.json_to_sheet([
				{
					Seniority: 'senior',
					Years: 10,
					Availability: 1,
				},
			]);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

			const result = service.parseExcel(buffer);

			expect(result.availability).toBe(true);
		});

		it('debería interpretar availability con valor numérico 0 como false', () => {
			const worksheet = XLSX.utils.json_to_sheet([
				{
					Seniority: 'junior',
					Years: 0,
					Availability: 0,
				},
			]);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

			const result = service.parseExcel(buffer);

			expect(result.availability).toBe(false);
		});

		it('debería redondear years a entero si es decimal', () => {
			const worksheet = XLSX.utils.json_to_sheet([
				{
					Seniority: 'senior',
					Years: 5.7,
					Availability: true,
				},
			]);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

			const result = service.parseExcel(buffer);

			expect(result.years).toBe(5);
		});

		it('debería lanzar BadRequestException si el buffer es inválido', () => {
			const buffer = Buffer.from('not an excel file') as Buffer;

			expect(() => service.parseExcel(buffer)).toThrow(BadRequestException);
			// xlsx intenta leer el buffer inválido y genera un Excel vacío,
			// por lo que el error es sobre filas faltantes
			expect(() => service.parseExcel(buffer)).toThrow(/al menos 1 fila/);
		});

		it('debería lanzar BadRequestException si el Excel no tiene filas de datos', () => {
			// Crear un Excel con headers pero sin datos
			const worksheet = XLSX.utils.json_to_sheet([]);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

			expect(() => service.parseExcel(buffer)).toThrow(BadRequestException);
			expect(() => service.parseExcel(buffer)).toThrow(
				'El archivo Excel debe contener al menos 1 fila de datos',
			);
		});

		it('debería lanzar BadRequestException si el Excel tiene más de 1 fila', () => {
			// Crear un Excel con 2 filas
			const worksheet = XLSX.utils.json_to_sheet([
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
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

			expect(() => service.parseExcel(buffer)).toThrow(BadRequestException);
			expect(() => service.parseExcel(buffer)).toThrow(
				'El archivo Excel debe contener exactamente 1 fila de datos',
			);
		});

		it('debería lanzar BadRequestException si falta la columna Seniority', () => {
			const worksheet = XLSX.utils.json_to_sheet([
				{
					Years: 5,
					Availability: true,
				},
			]);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

			expect(() => service.parseExcel(buffer)).toThrow(BadRequestException);
			expect(() => service.parseExcel(buffer)).toThrow(
				'El Excel debe contener la columna "Seniority"',
			);
		});

		it('debería lanzar BadRequestException si Seniority no es junior o senior', () => {
			const worksheet = XLSX.utils.json_to_sheet([
				{
					Seniority: 'middle',
					Years: 3,
					Availability: true,
				},
			]);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

			expect(() => service.parseExcel(buffer)).toThrow(BadRequestException);
			expect(() => service.parseExcel(buffer)).toThrow(
				'El campo Seniority debe ser "junior" o "senior"',
			);
		});

		it('debería lanzar BadRequestException si falta la columna Years', () => {
			const worksheet = XLSX.utils.json_to_sheet([
				{
					Seniority: 'senior',
					Availability: true,
				},
			]);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

			expect(() => service.parseExcel(buffer)).toThrow(BadRequestException);
			expect(() => service.parseExcel(buffer)).toThrow(
				'El Excel debe contener la columna "Years"',
			);
		});

		it('debería lanzar BadRequestException si Years no es un número válido', () => {
			const worksheet = XLSX.utils.json_to_sheet([
				{
					Seniority: 'senior',
					Years: 'invalid',
					Availability: true,
				},
			]);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

			expect(() => service.parseExcel(buffer)).toThrow(BadRequestException);
			expect(() => service.parseExcel(buffer)).toThrow(
				'El campo Years debe ser un número mayor o igual a 0',
			);
		});

		it('debería lanzar BadRequestException si Years es negativo', () => {
			const worksheet = XLSX.utils.json_to_sheet([
				{
					Seniority: 'junior',
					Years: -1,
					Availability: true,
				},
			]);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

			expect(() => service.parseExcel(buffer)).toThrow(BadRequestException);
			expect(() => service.parseExcel(buffer)).toThrow(
				'El campo Years debe ser un número mayor o igual a 0',
			);
		});

		it('debería lanzar BadRequestException si falta la columna Availability', () => {
			const worksheet = XLSX.utils.json_to_sheet([
				{
					Seniority: 'senior',
					Years: 5,
				},
			]);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

			expect(() => service.parseExcel(buffer)).toThrow(BadRequestException);
			expect(() => service.parseExcel(buffer)).toThrow(
				'El Excel debe contener la columna "Availability"',
			);
		});

		it('debería lanzar BadRequestException si Availability tiene un valor inválido', () => {
			const worksheet = XLSX.utils.json_to_sheet([
				{
					Seniority: 'junior',
					Years: 2,
					Availability: 'maybe',
				},
			]);
			const workbook = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
			const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;

			expect(() => service.parseExcel(buffer)).toThrow(BadRequestException);
			expect(() => service.parseExcel(buffer)).toThrow(
				'El campo Availability debe ser un valor booleano',
			);
		});
	});
});
