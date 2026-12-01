import { defineConfig } from 'vitest/config';
import { loadEnvFile } from './src/config/load-env-file.js';

loadEnvFile();

const testDatabaseUrl = process.env.DATABASE_URL_TEST;
if (!testDatabaseUrl) {
  throw new Error(
    'DATABASE_URL_TEST não definida: os testes precisam de um banco separado (veja .env.example).',
  );
}
// Vale para o globalSetup (migrations) e para os arquivos de teste.
process.env.DATABASE_URL = testDatabaseUrl;
process.env.NODE_ENV = 'test';

export default defineConfig({
  test: {
    globalSetup: './src/test/global-setup.ts',
    setupFiles: ['./src/test/setup.ts'],
    // Todos os arquivos usam o mesmo banco; em paralelo um limparia os dados do outro.
    fileParallelism: false,
  },
});
