import type { PrismaClient } from '../lib/prisma';
import { IUserRepository, UserWithPassword } from './i-user-repository';
import { User, CreateUserDTO } from '../domain/user';

export class PrismaUserRepository implements IUserRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async create(dto: CreateUserDTO, passwordHash: string): Promise<User> {
        const user = await this.prisma.user.create({
            data: { name: dto.name, email: dto.email, password: passwordHash },
            select: { id: true, name: true, email: true, createdAt: true },
        });
        return user;
    }

    async findByEmail(email: string): Promise<UserWithPassword | null> {
        return this.prisma.user.findUnique({
            where: { email },
            select: { id: true, name: true, email: true, password: true, createdAt: true },
        });
    }

    async findById(id: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { id },
            select: { id: true, name: true, email: true, createdAt: true },
        });
    }
}
