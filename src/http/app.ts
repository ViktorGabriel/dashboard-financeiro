import cors from 'cors';
import express, { Express, NextFunction, Request, RequestHandler, Response } from 'express';
import { parseTransactionFilters } from '../domain/validation';
import { createEnsureAuthenticated, getAuthenticatedUserId } from '../middlewares/ensure-authenticated';
import { errorHandler, notFoundHandler } from '../middlewares/error-handler';
import { ITransactionRepository } from '../repositories/i-transaction-repository';
import { IUserRepository } from '../repositories/i-user-repository';
import { AuthenticateUserUseCase } from '../use-cases/authenticate-user';
import { CreateTransactionUseCase } from '../use-cases/create-transaction';
import { GetCashFlowUseCase } from '../use-cases/get-cash-flow';
import { GetCategoryBreakdownUseCase } from '../use-cases/get-category-breakdown';
import { GetSummaryUseCase, UserScopedFilter } from '../use-cases/get-summary';
import { ListTransactionsUseCase } from '../use-cases/list-transactions';
import { RegisterUserUseCase } from '../use-cases/register-user';

export interface AppDependencies {
    transactionRepository: ITransactionRepository;
    userRepository: IUserRepository;
    jwtSecret: string;
    corsOrigin?: string | string[];
    /** Custo do bcrypt; testes usam um valor baixo para rodar rápido. */
    passwordHashRounds?: number;
}

/**
 * Encaminha rejeições de handlers assíncronos para o error handler central.
 * (O Express 5 já faz isso nativamente; o wrapper deixa o contrato explícito.)
 */
function route(handler: (req: Request, res: Response) => Promise<void>): RequestHandler {
    return (req: Request, res: Response, next: NextFunction) => {
        handler(req, res).catch(next);
    };
}

/** Filtros da query string sempre escopados ao usuário autenticado. */
function scopedFilter(req: Request): UserScopedFilter {
    return { ...parseTransactionFilters(req.query), userId: getAuthenticatedUserId(req) };
}

/**
 * Monta a aplicação Express sem abrir porta — permite testes de integração via HTTP
 * com repositórios em memória ou com o banco real.
 */
export function createApp(deps: AppDependencies): Express {
    const { transactionRepository, userRepository, jwtSecret } = deps;

    const createTransaction = new CreateTransactionUseCase(transactionRepository);
    const listTransactions = new ListTransactionsUseCase(transactionRepository);
    const getSummary = new GetSummaryUseCase(transactionRepository);
    const getCashFlow = new GetCashFlowUseCase(transactionRepository);
    const getCategoryBreakdown = new GetCategoryBreakdownUseCase(transactionRepository);
    const registerUser = new RegisterUserUseCase(userRepository, deps.passwordHashRounds);
    const authenticateUser = new AuthenticateUserUseCase(userRepository, jwtSecret);
    const ensureAuthenticated = createEnsureAuthenticated(jwtSecret);

    const app = express();
    app.disable('x-powered-by');
    app.use(cors({ origin: deps.corsOrigin ?? '*' }));
    app.use(express.json({ limit: '100kb' }));

    app.get('/health', (_req: Request, res: Response) => {
        res.status(200).json({ status: 'ok' });
    });

    // ─── Rotas públicas de Autenticação ──────────────────────────────────────
    app.post('/auth/register', route(async (req: Request, res: Response) => {
        const user = await registerUser.execute(req.body);
        res.status(201).json(user);
    }));

    app.post('/auth/login', route(async (req: Request, res: Response) => {
        const result = await authenticateUser.execute(req.body);
        res.status(200).json(result);
    }));

    // ─── Rotas protegidas (JWT) ──────────────────────────────────────────────
    app.post('/transactions', ensureAuthenticated, route(async (req: Request, res: Response) => {
        const transaction = await createTransaction.execute({
            userId: getAuthenticatedUserId(req),
            data: req.body,
        });
        res.status(201).json(transaction);
    }));

    app.get('/transactions', ensureAuthenticated, route(async (req: Request, res: Response) => {
        res.status(200).json(await listTransactions.execute(scopedFilter(req)));
    }));

    app.get('/summary', ensureAuthenticated, route(async (req: Request, res: Response) => {
        res.status(200).json(await getSummary.execute(scopedFilter(req)));
    }));

    app.get('/dashboard/cash-flow', ensureAuthenticated, route(async (req: Request, res: Response) => {
        res.status(200).json(await getCashFlow.execute(scopedFilter(req)));
    }));

    app.get('/dashboard/categories', ensureAuthenticated, route(async (req: Request, res: Response) => {
        res.status(200).json(await getCategoryBreakdown.execute(scopedFilter(req)));
    }));

    app.use(notFoundHandler);
    app.use(errorHandler);

    return app;
}
