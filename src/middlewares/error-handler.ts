import { NextFunction, Request, Response } from 'express';
import { AppError } from '../domain/errors';

function isBodyParserError(error: unknown): error is { type: string; status: number } {
    return typeof error === 'object'
        && error !== null
        && 'type' in error
        && (error as { type: unknown }).type === 'entity.parse.failed';
}

export function notFoundHandler(_req: Request, res: Response) {
    res.status(404).json({ message: 'Rota não encontrada.' });
}

/**
 * Tratamento centralizado: erros de domínio viram o status correspondente;
 * qualquer outro erro é registrado e responde 500 sem expor detalhes internos.
 */
export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
    if (error instanceof AppError) {
        return res.status(error.statusCode).json({ message: error.message });
    }

    if (isBodyParserError(error)) {
        return res.status(400).json({ message: 'JSON malformado.' });
    }

    console.error('[error]', error);
    return res.status(500).json({ message: 'Erro interno do servidor.' });
}
