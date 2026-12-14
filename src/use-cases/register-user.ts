import { hash } from 'bcryptjs';
import { ConflictError } from '../domain/errors';
import { User } from '../domain/user';
import { parseRegisterInput } from '../domain/validation';
import { IUserRepository } from '../repositories/i-user-repository';

export const PASSWORD_HASH_ROUNDS = 10;

export class RegisterUserUseCase {
    constructor(
        private readonly userRepository: IUserRepository,
        private readonly hashRounds: number = PASSWORD_HASH_ROUNDS,
    ) {}

    async execute(data: unknown): Promise<User> {
        const dto = parseRegisterInput(data);

        const existing = await this.userRepository.findByEmail(dto.email);
        if (existing) {
            throw new ConflictError('E-mail já cadastrado.');
        }

        const passwordHash = await hash(dto.password, this.hashRounds);
        return this.userRepository.create(dto, passwordHash);
    }
}
