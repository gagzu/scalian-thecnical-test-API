// eslint-disable-next-line node/no-extraneous-import
import type { FastifyRequest } from 'fastify';

import { BadRequestException, Controller, Post, Req } from '@nestjs/common';
import {
	ApiBody,
	ApiConsumes,
	ApiOperation,
	ApiResponse,
	ApiTags,
} from '@nestjs/swagger';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

import { ExcelParserService } from '@/contexts/candidates/application/services/excel-parser.service';
import { CandidateResponseDto } from '@/contexts/candidates/domain/dtos/candidate-response.dto';
import { UploadCandidateDto } from '@/contexts/candidates/domain/dtos/upload-candidate.dto';

/**
 * Controller para gestionar la carga y procesamiento de candidatos
 */
@ApiTags('candidates')
@Controller('api/candidates')
export class CandidatesController {
	constructor(private readonly excelParserService: ExcelParserService) {}

	/**
	 * Endpoint para subir un candidato con archivo Excel
	 * @param uploadDto - Datos del formulario (name, surname)
	 * @param file - Archivo Excel con datos adicionales
	 * @returns Candidato procesado con todos los datos
	 */
	@Post('upload')
	@ApiOperation({
		summary: 'Subir candidato con archivo Excel',
		description:
			'Recibe los datos del candidato (nombre, apellido) y un archivo Excel con información adicional (seniority, años, disponibilidad)',
	})
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		schema: {
			type: 'object',
			required: ['name', 'surname', 'file'],
			properties: {
				name: {
					type: 'string',
					description: 'Nombre del candidato',
					example: 'Juan',
				},
				surname: {
					type: 'string',
					description: 'Apellido del candidato',
					example: 'Pérez',
				},
				file: {
					type: 'string',
					format: 'binary',
					description: 'Archivo Excel (.xlsx o .xls) con exactamente 1 fila',
				},
			},
		},
	})
	@ApiResponse({
		status: 201,
		description: 'Candidato procesado exitosamente',
		type: CandidateResponseDto,
	})
	@ApiResponse({
		status: 400,
		description: 'Error de validación (archivo inválido, datos incorrectos)',
		schema: {
			type: 'object',
			properties: {
				statusCode: { type: 'number', example: 400 },
				message: {
					oneOf: [
						{
							type: 'string',
							example: 'El archivo debe ser un Excel válido',
						},
						{
							type: 'array',
							items: { type: 'string' },
							example: [
								'El nombre es obligatorio',
								'El apellido no puede exceder 100 caracteres',
							],
						},
					],
					description:
						'Mensaje de error. Puede ser un string único o un array de mensajes cuando hay múltiples errores de validación.',
				},
				error: { type: 'string', example: 'Bad Request' },
			},
		},
	})
	@ApiResponse({
		status: 500,
		description: 'Error interno del servidor',
	})
	async uploadCandidate(@Req() request: FastifyRequest): Promise<CandidateResponseDto> {
		try {
			// Procesar multipart data con Fastify
			const data = await request.file();

			if (!data) {
				throw new BadRequestException('Debe proporcionar un archivo Excel');
			}

			// Extraer campos del formulario
			// Usar Partial porque los campos pueden no existir si el cliente no los envía
			const fields = data.fields as Partial<
				Record<
					string,
					{ value: string; fieldnameTruncated: boolean; valueTruncated: boolean }
				>
			>;

			// Crear DTO con los datos del formulario
			const uploadDto = plainToClass(UploadCandidateDto, {
				name: fields.name?.value,
				surname: fields.surname?.value,
			});

			// Validar usando el DTO (class-|validator)
			const errors = await validate(uploadDto);
			if (errors.length > 0) {
				// Extraer mensajes de error
				const messages = errors.flatMap(error =>
					error.constraints ? Object.values(error.constraints) : [],
				);
				throw new BadRequestException(messages);
			}

			// Validar tipo MIME
			const allowedMimeTypes = [
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
				'application/vnd.ms-excel', // .xls
			];

			if (!allowedMimeTypes.includes(data.mimetype)) {
				throw new BadRequestException(
					'El archivo debe ser un Excel válido (.xlsx o .xls)',
				);
			}

			// Validar extensión del archivo
			const allowedExtensions = ['.xlsx', '.xls'];
			const fileExtension = data.filename
				.slice(data.filename.lastIndexOf('.'))
				.toLowerCase();

			if (!allowedExtensions.includes(fileExtension)) {
				throw new BadRequestException('El archivo debe tener extensión .xlsx o .xls');
			}

			// Leer el buffer del archivo
			const buffer = await data.toBuffer();

			// Validar tamaño del archivo (máximo 2MB)
			const maxSize = 2 * 1024 * 1024; // 2MB en bytes
			if (buffer.length > maxSize) {
				throw new BadRequestException(
					`El archivo excede el tamaño máximo permitido de 2MB (tamaño actual: ${Math.round(buffer.length / 1024)}KB)`,
				);
			}

			// Parsear el Excel
			const excelData = this.excelParserService.parseExcel(buffer);

			// Combinar los datos del formulario (validados por DTO) con los del Excel
			const response: CandidateResponseDto = {
				name: uploadDto.name,
				surname: uploadDto.surname,
				seniority: excelData.seniority,
				years: excelData.years,
				availability: excelData.availability,
			};

			return response;
		} catch (error) {
			if (error instanceof BadRequestException) {
				throw error;
			}

			throw new BadRequestException(
				`Error al procesar la solicitud: ${error instanceof Error ? error.message : 'Error desconocido'}`,
			);
		}
	}
}
