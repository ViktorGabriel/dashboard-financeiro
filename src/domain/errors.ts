/**
 * Erros de aplicação com código HTTP associado.
 * A camada HTTP traduz estes erros em respostas; qualquer outro erro vira 500
 * com mensagem genérica (para não vazar detalhes internos).
 */
export class AppError extends Error {
    constructor(message: string, public readonly statusCode: number) {
        super(message);
        this.name = new.target.name;
    }
}

export class ValidationError extends AppError {
    constructor(message: string) {
        super(message, 400);
    }
}

export class UnauthorizedError extends AppError {
    constructor(message = 'Não autorizado.') {
        super(message, 401);
    }
}

export class ConflictError extends AppError {
    constructor(message: string) {
        super(message, 409);
    }
}
