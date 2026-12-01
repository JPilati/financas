import bcrypt from 'bcryptjs';
import { Prisma } from '../../generated/prisma/client.js';
import { AppError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { DEFAULT_CATEGORIES } from '../categories/default-categories.js';
import type { LoginInput, RegisterInput } from './auth.schemas.js';

const BCRYPT_COST = 12;
// Comparado quando o e-mail não existe, para o login demorar o mesmo nos dois casos.
const DUMMY_HASH = bcrypt.hashSync('dummy-password-0', BCRYPT_COST);

const publicUser = { id: true, name: true, email: true, createdAt: true } as const;

export async function register({ name, email, password }: RegisterInput) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  try {
    return await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { name, email, passwordHash },
        select: publicUser,
      });
      await tx.category.createMany({
        data: DEFAULT_CATEGORIES.map((category) => ({ ...category, userId: user.id })),
      });
      return user;
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new AppError(409, 'EMAIL_IN_USE', 'Este e-mail já está cadastrado.');
    }
    throw error;
  }
}

export async function login({ email, password }: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email } });
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'E-mail ou senha incorretos.');
  }
  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
}

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({ where: { id }, select: publicUser });
  // Token válido de um usuário que não existe mais: trata como não logado.
  if (!user) throw new AppError(401, 'UNAUTHENTICATED', 'Faça login para continuar.');
  return user;
}
