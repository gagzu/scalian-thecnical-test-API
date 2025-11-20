import { Module } from '@nestjs/common';

import { CandidatesController } from '@/contexts/candidates/api/controllers/candidates.controller';
import { ExcelParserService } from '@/contexts/candidates/application/services/excel-parser.service';

/**
 * Módulo de candidatos
 * Gestiona la carga y procesamiento de candidatos desde archivos Excel
 */
@Module({
	controllers: [CandidatesController],
	providers: [ExcelParserService],
	exports: [ExcelParserService],
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class
export class CandidatesModule {}
