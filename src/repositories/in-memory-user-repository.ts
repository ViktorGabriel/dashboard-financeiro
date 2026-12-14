import { randomUUID } from 'node:crypto';
import { CreateUserDTO, User } from '../domain/user';
import { IUserRepository, UserWithPassword } from './i-user-repository';

export class InMemoryUserRepository implements IUserRepository {
    private readonly users: UserWithPassword[] = [];

    async create(dto: CreateUserDTO, passwordHash: string): Promise<User> {
        const user: UserWithPassword = {
            id: randomUUID(),
            name: dto.name,
            email: dto.email,
            password: passwordHash,
            createdAt: new Date(),
        };
        this.users.push(user);
        return toPublicUser(user);
    }

    async findByEmail(email: string): Promise<UserWithPassword | null> {
        const user = this.users.find((u) => u.email === email);
        return user ? { ...user } : null;
    }

    async findById(id: string): Promise<User | null> {
        const user = this.users.find((u) => u.id === id);
        return user ? toPublicUser(user) : null;
    }
}

function toPublicUser({ id, name, email, createdAt }: UserWithPassword): User {
    return { id, name, email, createdAt };
}
