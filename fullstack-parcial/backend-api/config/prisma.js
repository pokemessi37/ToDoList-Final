import { PrismaClient } from '@prisma/client';

// Instancia única de Prisma Client
const prisma = new PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
});

export default prisma;