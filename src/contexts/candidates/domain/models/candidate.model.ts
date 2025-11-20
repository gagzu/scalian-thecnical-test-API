/**
 * Modelo de dominio que representa un candidato
 */
export interface Candidate {
	name: string;
	surname: string;
	seniority: 'junior' | 'senior';
	years: number;
	availability: boolean;
}

export type Seniority = 'junior' | 'senior';
/**
 * Datos del Excel parseado
 */
export interface ExcelData {
	seniority: Seniority;
	years: number;
	availability: boolean;
}
