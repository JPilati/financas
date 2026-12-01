# Finanças

Aplicação web de controle financeiro pessoal: registre receitas e despesas, organize por categorias e acompanhe tudo num dashboard mensal.

> Em desenvolvimento. A especificação da v1 está em [`docs/SPEC-v1.md`](docs/SPEC-v1.md).

## Stack

- **API** (`apps/api`): Node.js, TypeScript, Express, PostgreSQL 16 + Prisma, Zod, Vitest + Supertest
- **Web** (`apps/web`): React 18, TypeScript, Vite, Tailwind CSS, Vitest + Testing Library
- Monorepo com npm workspaces, ESLint + Prettier na raiz, CI no GitHub Actions

## Pré-requisitos

- Node.js 22.12 ou mais recente
- Docker (para o PostgreSQL)

## Como rodar

```bash
npm install
cp .env.example .env      # ajuste os valores se precisar
docker compose up -d      # PostgreSQL com os bancos financas e financas_test
npm run dev               # API em http://localhost:3333 e web em http://localhost:5173
```

Em desenvolvimento o front chama `/api/...` na própria origem e o Vite repassa para a API.

Para conferir: `http://localhost:5173/api/health` deve responder `{ "status": "ok" }`, e a página inicial deve mostrar "API: online".

## Scripts

| Comando             | O que faz                                    |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Sobe API e front juntos, com recarga         |
| `npm run build`     | Gera o build de produção dos dois apps       |
| `npm run lint`      | ESLint + verificação do Prettier             |
| `npm run format`    | Formata o código com Prettier                |
| `npm run typecheck` | Checagem de tipos (TypeScript) nos dois apps |
| `npm test`          | Roda os testes dos dois apps                 |

## Estrutura

```
apps/
  api/   → back-end (Express)
  web/   → front-end (React + Vite)
docs/    → especificação
docker/  → script de criação do banco de teste
docker-compose.yml
```
