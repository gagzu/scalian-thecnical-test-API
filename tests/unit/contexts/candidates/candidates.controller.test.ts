// eslint-disable-next-line node/no-extraneous-import
import type { FastifyRequest } from 'fastify';
import type { ExcelData } from '@/contexts/candidates/domain/models/candidate.model';

import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CandidatesController } from '@/contexts/candidates/api/controllers/candidates.controller';
import { ExcelParserService } from '@/contexts/candidates/application/services/excel-parser.service';

describe('CandidatesController', () => {
	let controller: CandidatesController;
	let excelParserService: ExcelParserService;

	beforeEach(() => {
		// Crear una instancia real del servicio para poder mockear sus métodos
		excelParserService = new ExcelParserService();
		controller = new CandidatesController(excelParserService);
	});

	describe('uploadCandidate', () => {
		it('debería procesar correctamente un candidato con archivo válido', async () => {
			const mockExcelData: ExcelData = {
				seniority: 'senior',
				years: 5,
				availability: true,
			};

			const buffer = Buffer.from('test excel data');

			const mockRequest = {
				file: vi.fn().mockResolvedValue({
					filename: 'test.xlsx',
					mimetype: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
					encoding: '7bit',
					fields: {
						name: { value: 'Juan' },
						surname: { value: 'Pérez' },
					},
					toBuffer: vi.fn().mockResolvedValue(buffer),
				}),
			} as unknown as FastifyRequest;

			vi.spyOn(excelParserService, 'parseExcel').mockReturnValue(mockExcelData);

			const result = await controller.uploadCandidate(mockRequest);

			expect(result).toEqual({
				name: 'Juan',
				surname: 'Pérez',
				seniority: 'senior',
				years: 5,
				availability: true,
			});

			// eslint-disable-next-line @typescript-eslint/unbound-method
			expect(excelParserService.parseExcel).toHaveBeenCalledWith(buffer);
		});

		it('debería lanzar BadRequestException si no se proporciona archivo', async () => {
			const mockRequest = {
				file: vi.fn().mockResolvedValue(null),
			} as unknown as FastifyRequest;

			await expect(controller.uploadCandidate(mockRequest)).rejects.toThrow(
				BadRequestException,
			);
			await expect(controller.uploadCandidate(mockRequest)).rejects.toThrow(
				'Debe proporcionar un archivo Excel',
			);
		});

		it('debería lanzar BadRequestException si falta el nombre', async () => {
			const mockRequest = {
				file: vi.fn().mockResolvedValue({
					filename: 'test.xlsx',
					mimetype: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
					fields: {
						surname: { value: 'Pérez' },
					},
					toBuffer: vi.fn().mockResolvedValue(Buffer.from('test')),
				}),
			} as unknown as FastifyRequest;

			try {
				await controller.uploadCandidate(mockRequest);
				expect.fail('Should have thrown BadRequestException');
			} catch (error) {
				expect(error).toBeInstanceOf(BadRequestException);
				// BadRequestException con array guarda los mensajes en getResponse()
				const response = (error as BadRequestException).getResponse() as {
					message: string[];
				};
				expect(response.message).toEqual(
					expect.arrayContaining([expect.stringContaining('El nombre es obligatorio')]),
				);
			}
		});

		it('debería lanzar BadRequestException si falta el apellido', async () => {
			const mockRequest = {
				file: vi.fn().mockResolvedValue({
					filename: 'test.xlsx',
					mimetype: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
					fields: {
						name: { value: 'Juan' },
					},
					toBuffer: vi.fn().mockResolvedValue(Buffer.from('test')),
				}),
			} as unknown as FastifyRequest;

			try {
				await controller.uploadCandidate(mockRequest);
				expect.fail('Should have thrown BadRequestException');
			} catch (error) {
				expect(error).toBeInstanceOf(BadRequestException);
				// BadRequestException con array guarda los mensajes en getResponse()
				const response = (error as BadRequestException).getResponse() as {
					message: string[];
				};
				expect(response.message).toEqual(
					expect.arrayContaining([expect.stringContaining('El apellido es obligatorio')]),
				);
			}
		});

		it('debería lanzar BadRequestException si el archivo excede 2MB', async () => {
			const largeBuffer = Buffer.alloc(3 * 1024 * 1024); // 3MB

			const mockRequest = {
				file: vi.fn().mockResolvedValue({
					filename: 'test.xlsx',
					mimetype: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
					fields: {
						name: { value: 'Juan' },
						surname: { value: 'Pérez' },
					},
					toBuffer: vi.fn().mockResolvedValue(largeBuffer),
				}),
			} as unknown as FastifyRequest;

			await expect(controller.uploadCandidate(mockRequest)).rejects.toThrow(
				BadRequestException,
			);
			await expect(controller.uploadCandidate(mockRequest)).rejects.toThrow(
				/excede el tamaño máximo permitido de 2MB/,
			);
		});

		it('debería lanzar BadRequestException si el tipo MIME no es válido', async () => {
			const mockRequest = {
				file: vi.fn().mockResolvedValue({
					filename: 'test.pdf',
					mimetype: 'application/pdf',
					fields: {
						name: { value: 'Juan' },
						surname: { value: 'Pérez' },
					},
					toBuffer: vi.fn().mockResolvedValue(Buffer.from('test')),
				}),
			} as unknown as FastifyRequest;

			await expect(controller.uploadCandidate(mockRequest)).rejects.toThrow(
				BadRequestException,
			);
			await expect(controller.uploadCandidate(mockRequest)).rejects.toThrow(
				'El archivo debe ser un Excel válido',
			);
		});

		it('debería lanzar BadRequestException si la extensión no es válida', async () => {
			const mockRequest = {
				file: vi.fn().mockResolvedValue({
					filename: 'test.txt',
					mimetype: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
					fields: {
						name: { value: 'Juan' },
						surname: { value: 'Pérez' },
					},
					toBuffer: vi.fn().mockResolvedValue(Buffer.from('test')),
				}),
			} as unknown as FastifyRequest;

			await expect(controller.uploadCandidate(mockRequest)).rejects.toThrow(
				BadRequestException,
			);
			await expect(controller.uploadCandidate(mockRequest)).rejects.toThrow(
				'El archivo debe tener extensión .xlsx o .xls',
			);
		});

		it('debería propagar errores del servicio de parseo', async () => {
			const buffer = Buffer.from('invalid excel data');

			const mockRequest = {
				file: vi.fn().mockResolvedValue({
					filename: 'test.xlsx',
					mimetype: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
					fields: {
						name: { value: 'Juan' },
						surname: { value: 'Pérez' },
					},
					toBuffer: vi.fn().mockResolvedValue(buffer),
				}),
			} as unknown as FastifyRequest;

			const error = new BadRequestException(
				'El archivo Excel debe contener exactamente 1 fila de datos',
			);
			vi.spyOn(excelParserService, 'parseExcel').mockImplementation(() => {
				throw error;
			});

			await expect(controller.uploadCandidate(mockRequest)).rejects.toThrow(error);
		});
	});
});
