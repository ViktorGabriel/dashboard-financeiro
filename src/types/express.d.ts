export {};

declare module 'express-serve-static-core' {
    interface Request {
        /** Definido pelo middleware de autenticação a partir do `sub` do JWT. */
        userId?: string;
    }
}
