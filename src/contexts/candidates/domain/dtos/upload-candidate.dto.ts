import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

/**
 * DTO para validar los datos del formulario de carga de candidato
 */
export class UploadCandidateDto {
	@IsString({ message: 'El nombre debe ser una cadena de texto' })
	@IsNotEmpty({ message: 'El nombre es obligatorio' })
	@MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres' })
	@MaxLength(100, { message: 'El nombre no puede exceder 100 caracteres' })
	name!: string;

	@IsString({ message: 'El apellido debe ser una cadena de texto' })
	@IsNotEmpty({ message: 'El apellido es obligatorio' })
	@MinLength(2, { message: 'El apellido debe tener al menos 2 caracteres' })
	@MaxLength(100, { message: 'El apellido no puede exceder 100 caracteres' })
	surname!: string;
}
