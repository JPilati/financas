import { fileURLToPath } from 'node:url';

/** Carrega o .env da raiz do monorepo, se existir. Variáveis já definidas no ambiente têm prioridade. */
export function loadEnvFile() {
  try {
    process.loadEnvFile(fileURLToPath(new URL('../../../../.env', import.meta.url)));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
}
