import { PrismaClient } from '@prisma/client';

// Глобальная переменная для хранения экземпляра Prisma
const globalForPrisma = global;

// Создание единственного экземпляра Prisma Client
export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

// В режиме разработки сохраняем экземпляр глобально
// чтобы избежать создания множества подключений при hot reload
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
