import { z } from 'zod';
import { loadEnvFile } from './load-env-file.js';

loadEnvFile();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().positive().default(3333),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32, 'precisa ter pelo menos 32 caracteres'),
  CORS_ORIGIN: z.url().default('http://localhost:5173'),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: NodeJS.ProcessEnv): Env {
  const result = envSchema.safeParse(source);
  if (result.success) return result.data;

  const problems = result.error.issues.map((issue) => {
    const name = issue.path.join('.');
    const reason = source[name] ? issue.message : 'obrigatória e não definida';
    return `  - ${name}: ${reason}`;
  });
  throw new Error(
    `Variáveis de ambiente inválidas:\n${problems.join('\n')}\nConfira o arquivo .env (modelo em .env.example).`,
  );
}

export const env = parseEnv(process.env);
