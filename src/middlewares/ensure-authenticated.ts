import { NextFunction, Request, RequestHandler, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../domain/errors';

function extractBearerToken(header: string | undefined): string | null {
    if (!header) return null;
    const [scheme, token] = header.split(' ');
    return scheme === 'Bearer' && token ? token : null;
}

/** Cria o middleware que valida o JWT e anexa `req.userId`. */
export function createEnsureAuthenticated(jwtSecret: string): RequestHandler {
    return function ensureAuthenticated(req: Request, _res: Response, next: NextFunction) {
        const token = extractBearerToken(req.headers.authorization);
        if (!token) {
            return next(new UnauthorizedError('Token não informado.'));
        }

        try {
            const payload = jwt.verify(token, jwtSecret);
            if (typeof payload === 'string' || typeof payload.sub !== 'string' || !payload.sub) {
                return next(new UnauthorizedError('Token inválido ou expirado.'));
            }
            req.userId = payload.sub;
            return next();
        } catch {
            return next(new UnauthorizedError('Token inválido ou expirado.'));
        }
    };
}

/** Lê o usuário autenticado; falha explicitamente se a rota não passou pelo middleware. */
export function getAuthenticatedUserId(req: Request): string {
    if (!req.userId) {
        throw new UnauthorizedError();
    }
    return req.userId;
}
