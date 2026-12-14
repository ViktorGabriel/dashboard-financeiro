import { compare } from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../domain/errors';
import { AuthResponse } from '../domain/user';
import { parseLoginInput } from '../domain/validation';
import { IUserRepository } from '../repositories/i-user-repository';

export const TOKEN_EXPIRATION = '7d';

export class AuthenticateUserUseCase {
    constructor(
        private readonly userRepository: IUserRepository,
        private readonly jwtSecret: string,
    ) {}

    async execute(data: unknown): Promise<AuthResponse> {
        const dto = parseLoginInput(data);

        const user = await this.userRepository.findByEmail(dto.email);
        // Mesma mensagem para e-mail inexistente e senha errada (evita enumeração de usuários).
        if (!user || !(await compare(dto.password, user.password))) {
            throw new UnauthorizedError('Credenciais inválidas.');
        }

        const token = jwt.sign({ sub: user.id }, this.jwtSecret, { expiresIn: TOKEN_EXPIRATION });

        return {
            user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt },
            token,
        };
    }
}
