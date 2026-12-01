import { defineConfig } from 'prisma/config';
import { loadEnvFile } from './src/config/load-env-file.js';

loadEnvFile();

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Vazio só serve para `prisma generate`, que não conecta no banco.
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
