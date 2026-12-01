import type { TransactionType } from '../../generated/prisma/client.js';

const EXPENSE = [
  'Alimentação',
  'Transporte',
  'Moradia',
  'Contas',
  'Saúde',
  'Educação',
  'Lazer',
  'Compras',
  'Outros',
];
const INCOME = ['Salário', 'Renda extra', 'Investimentos', 'Outros'];

/** Categorias criadas para todo usuário novo no cadastro. */
export const DEFAULT_CATEGORIES: { name: string; type: TransactionType }[] = [
  ...EXPENSE.map((name) => ({ name, type: 'EXPENSE' as const })),
  ...INCOME.map((name) => ({ name, type: 'INCOME' as const })),
];
