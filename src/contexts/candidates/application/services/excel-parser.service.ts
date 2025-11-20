import type {
	ExcelData,
	Seniority,
} from '@/contexts/candidates/domain/models/candidate.model';

import { BadRequestException, Injectable } from '@nestjs/common';
import * as XLSX from 'xlsx';

/**
 * Servicio para parsear archivos Excel y extraer datos de candidatos
 */
@Injectable()
export class ExcelParserService {
	/**
	 * Parsea un buffer de archivo Excel y extrae los datos de la primera fila
	 * @param buffer - Buffer del archivo Excel
	 * @returns Datos extraídos del Excel
	 * @throws BadRequestException si el formato es inválido
	 */
	parseExcel(buffer: Buffer): ExcelData {
		try {
			// Leer el archivo Excel desde el buffer
			const workbook = XLSX.read(buffer, { type: 'buffer' });

			// Obtener la primera hoja
			const sheetName = workbook.SheetNames[0];
			if (!sheetName) {
				throw new BadRequestException('El archivo Excel no contiene ninguna hoja');
			}

			const worksheet = workbook.Sheets[sheetName];

			// Convertir la hoja a JSON
			const data = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet);

			// Validar que hay exactamente 1 fila de datos
			if (data.length === 0) {
				throw new BadRequestException(
					'El archivo Excel debe contener al menos 1 fila de datos',
				);
			}

			if (data.length > 1) {
				throw new BadRequestException(
					'El archivo Excel debe contener exactamente 1 fila de datos',
				);
			}

			// Extraer la primera (y única) fila
			const row = data[0];

			// Validar y extraer las columnas requeridas
			const seniority = this.extractSeniority(row);
			const years = this.extractYears(row);
			const availability = this.extractAvailability(row);

			return {
				seniority,
				years,
				availability,
			};
		} catch (error) {
			if (error instanceof BadRequestException) {
				throw error;
			}

			throw new BadRequestException(
				`Error al procesar el archivo Excel: ${error instanceof Error ? error.message : 'Error desconocido'}`,
			);
		}
	}

	/**
	 * Extrae y valida el campo seniority
	 */
	private extractSeniority(row: Record<string, unknown>): Seniority {
		const seniority = row.Seniority;

		if (!seniority) {
			throw new BadRequestException('El Excel debe contener la columna "Seniority"');
		}

		// eslint-disable-next-line @typescript-eslint/no-base-to-string
		const seniorityStr = String(seniority).toLowerCase().trim();

		const validSeniorities: Seniority[] = ['junior', 'senior'];
		if (!validSeniorities.includes(seniorityStr as Seniority)) {
			throw new BadRequestException('El campo Seniority debe ser "junior" o "senior"');
		}

		return seniorityStr as Seniority;
	}

	/**
	 * Extrae y valida el campo years
	 */
	private extractYears(row: Record<string, unknown>): number {
		const years = row.Years;

		if (years === undefined || years === null || years === '') {
			throw new BadRequestException('El Excel debe contener la columna "Years"');
		}

		const yearsNum = Number(years);

		if (Number.isNaN(yearsNum) || yearsNum < 0) {
			throw new BadRequestException(
				'El campo Years debe ser un número mayor o igual a 0',
			);
		}

		// Redondear a entero
		return Math.floor(yearsNum);
	}

	/**
	 * Extrae y valida el campo availability
	 */
	private extractAvailability(row: Record<string, unknown>): boolean {
		const availability = row.Availability;

		if (availability === undefined || availability === null) {
			throw new BadRequestException('El Excel debe contener la columna "Availability"');
		}

		// Convertir diferentes formatos a boolean
		// eslint-disable-next-line @typescript-eslint/no-base-to-string
		const availabilityStr = String(availability).toLowerCase().trim();

		// Valores true: true, 1, yes, sí, si
		if (
			availabilityStr === 'true' ||
			availabilityStr === '1' ||
			availabilityStr === 'yes' ||
			availabilityStr === 'sí' ||
			availabilityStr === 'si'
		) {
			return true;
		}

		// Valores false: false, 0, no
		if (
			availabilityStr === 'false' ||
			availabilityStr === '0' ||
			availabilityStr === 'no'
		) {
			return false;
		}

		// Si es un boolean directo
		if (typeof availability === 'boolean') {
			return availability;
		}

		throw new BadRequestException(
			'El campo Availability debe ser un valor booleano (true/false, 1/0, yes/no/sí/si)',
		);
	}
}
