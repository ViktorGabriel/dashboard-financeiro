import { User, CreateUserDTO } from '../domain/user';

export type UserWithPassword = User & { password: string };

export interface IUserRepository {
    create(dto: CreateUserDTO, passwordHash: string): Promise<User>;
    findByEmail(email: string): Promise<UserWithPassword | null>;
    findById(id: string): Promise<User | null>;
}
