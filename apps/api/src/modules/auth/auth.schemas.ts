import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email('E-mail inválido.').max(254));

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome.').max(80, 'Use no máximo 80 caracteres.'),
  email,
  password: z
    .string()
    .min(8, 'A senha precisa ter pelo menos 8 caracteres.')
    // bcrypt ignora o que passa de 72 bytes
    .max(72, 'A senha pode ter no máximo 72 caracteres.')
    .regex(/[a-zA-Z]/, 'A senha precisa ter pelo menos uma letra.')
    .regex(/\d/, 'A senha precisa ter pelo menos um número.'),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Informe a senha.'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
