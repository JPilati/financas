import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../app.js';
import { prisma } from '../../lib/prisma.js';

const app = createApp();
const newUser = { name: 'Ana', email: 'Ana@Exemplo.com', password: 'senha1234' };

function register(body: object = newUser) {
  return request(app).post('/api/auth/register').send(body);
}

function sessionCookie(res: request.Response) {
  const cookies = ([] as string[]).concat(res.headers['set-cookie'] ?? []);
  return cookies.find((c) => c.startsWith('token='));
}

describe('POST /api/auth/register', () => {
  it('cria o usuário com e-mail em minúsculas, sem senha na resposta, e deixa logado', async () => {
    const res = await register();

    expect(res.status).toBe(201);
    expect(res.body.user).toEqual({
      id: expect.any(String),
      name: 'Ana',
      email: 'ana@exemplo.com',
      createdAt: expect.any(String),
    });
    expect(JSON.stringify(res.body)).not.toMatch(/senha1234|passwordHash/);
    expect(sessionCookie(res)).toMatch(/HttpOnly/i);
    expect(sessionCookie(res)).toMatch(/SameSite=Lax/i);
  });

  it('cria as categorias padrão do usuário', async () => {
    const res = await register();
    const categories = await prisma.category.findMany({ where: { userId: res.body.user.id } });

    const names = (type: string) =>
      categories
        .filter((c) => c.type === type)
        .map((c) => c.name)
        .sort();
    expect(names('EXPENSE')).toEqual(
      [
        'Alimentação',
        'Compras',
        'Contas',
        'Educação',
        'Lazer',
        'Moradia',
        'Outros',
        'Saúde',
        'Transporte',
      ].sort(),
    );
    expect(names('INCOME')).toEqual(['Investimentos', 'Outros', 'Renda extra', 'Salário'].sort());
  });

  it('responde 409 se o e-mail já existe, sem diferenciar maiúsculas', async () => {
    await register();
    const res = await register({ ...newUser, email: 'ANA@exemplo.COM' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_IN_USE');
    expect(await prisma.user.count()).toBe(1);
  });

  it('responde 400 com detalhes quando os dados são inválidos', async () => {
    const res = await register({ name: '', email: 'nao-e-email', password: 'somenteletras' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    const paths = res.body.error.details.map((d: { path: string }) => d.path);
    expect(paths).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });
});

describe('POST /api/auth/login', () => {
  it('faz login com e-mail e senha certos', async () => {
    await register();
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ana@exemplo.com', password: 'senha1234' });

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('ana@exemplo.com');
    expect(sessionCookie(res)).toBeDefined();
  });

  it('responde 401 com a mesma mensagem para senha errada e e-mail inexistente', async () => {
    await register();
    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ana@exemplo.com', password: 'errada123' });
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ninguem@exemplo.com', password: 'senha1234' });

    for (const res of [wrongPassword, unknownEmail]) {
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
      expect(sessionCookie(res)).toBeUndefined();
    }
    expect(wrongPassword.body.error.message).toBe(unknownEmail.body.error.message);
  });
});

describe('GET /api/auth/me e POST /api/auth/logout', () => {
  it('retorna o usuário logado e deixa de reconhecer depois do logout', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send(newUser);

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('ana@exemplo.com');

    expect((await agent.post('/api/auth/logout')).status).toBe(204);
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });

  it('responde 401 sem cookie ou com token inválido', async () => {
    const noCookie = await request(app).get('/api/auth/me');
    const badToken = await request(app).get('/api/auth/me').set('Cookie', 'token=invalido');

    for (const res of [noCookie, badToken]) {
      expect(res.status).toBe(401);
      expect(res.body.error).toEqual({
        code: 'UNAUTHENTICATED',
        message: expect.any(String),
        details: [],
      });
    }
  });
});
