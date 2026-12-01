import { afterAll, beforeEach } from 'vitest';
import { prisma } from '../lib/prisma.js';

// Trava de segurança: a limpeza abaixo nunca pode rodar no banco de desenvolvimento.
if (process.env.DATABASE_URL !== process.env.DATABASE_URL_TEST) {
  throw new Error('Os testes só rodam com DATABASE_URL apontando para DATABASE_URL_TEST.');
}

beforeEach(async () => {
  await prisma.$executeRaw`TRUNCATE TABLE "Transaction", "Category", "User" CASCADE`;
});

afterAll(async () => {
  await prisma.$disconnect();
});
