/**
 * Declaraciones de tipos para Express/Multer
 * Necesarias para la compatibilidad con Fastify
 */

declare namespace Express {
	namespace Multer {
		interface File {
			fieldname: string;
			originalname: string;
			encoding: string;
			mimetype: string;
			size: number;
			buffer: Buffer;
			stream: NodeJS.ReadableStream;
			destination: string;
			filename: string;
			path: string;
		}
	}
}
