import { execSync } from 'node:child_process';

/** Aplica as migrations no banco de teste antes de rodar a suíte. */
export default function setup() {
  execSync('npx prisma migrate deploy', { stdio: 'inherit' });
}
