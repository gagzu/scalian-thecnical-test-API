import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO de respuesta con los datos del candidato procesado
 */
export class CandidateResponseDto {
	@ApiProperty({
		description: 'Nombre del candidato',
		example: 'Juan',
	})
	name!: string;

	@ApiProperty({
		description: 'Apellido del candidato',
		example: 'Pérez',
	})
	surname!: string;

	@ApiProperty({
		description: 'Nivel de seniority del candidato',
		example: 'senior',
		enum: ['junior', 'senior'],
	})
	seniority!: 'junior' | 'senior';

	@ApiProperty({
		description: 'Años de experiencia',
		example: 5,
	})
	years!: number;

	@ApiProperty({
		description: 'Disponibilidad del candidato',
		example: true,
	})
	availability!: boolean;
}
