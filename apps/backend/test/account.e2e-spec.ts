import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { AppModule } from '../src/infra/app.module.ts';
import { PrismaService } from '../src/infra/database/prisma/prisma.service.ts';
import { AccountsRepository } from '../src/domain/auth/application/repositories/accounts-repository.ts';
import type { Account } from '../src/domain/auth/enterprise/account.ts';

class MemoryAccounts extends AccountsRepository {
  items: Account[] = [];
  async findByEmail(email: string) {
    return this.items.find((x) => x.email === email) ?? null;
  }
  async create(account: Account) {
    if (await this.findByEmail(account.email)) return 'duplicate' as const;
    this.items.push(account);
    return 'created' as const;
  }
}

describe('contas por HTTP', () => {
  let app: INestApplication;
  let accounts: MemoryAccounts;
  beforeEach(async () => {
    accounts = new MemoryAccounts();
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue({ checkConnection: async () => undefined })
      .overrideProvider(AccountsRepository)
      .useValue(accounts)
      .compile();
    app = module.createNestApplication();
    await app.init();
  });
  afterEach(async () => {
    await app.close();
  });
  it('cadastra, autentica e rejeita duplicação e credenciais inválidas', async () => {
    const created = await request(app.getHttpServer())
      .post('/accounts')
      .send({
        name: 'Pessoa Exemplo',
        email: 'Person@example.com',
        password: 'password123',
      })
      .expect(201);
    expect(created.body.name).toBe('Pessoa Exemplo');
    expect(created.body.email).toBe('person@example.com');
    expect(created.body.passwordHash).toBeUndefined();
    await request(app.getHttpServer())
      .post('/accounts')
      .send({
        name: 'Pessoa Exemplo',
        email: 'person@example.com',
        password: 'password123',
      })
      .expect(409);
    await request(app.getHttpServer())
      .post('/accounts/session')
      .send({ email: 'person@example.com', password: 'notright' })
      .expect(401);
    const login = await request(app.getHttpServer())
      .post('/accounts/session')
      .send({ email: 'person@example.com', password: 'password123' })
      .expect(201);
    await request(app.getHttpServer())
      .get('/health')
      .auth(login.body.token, { type: 'bearer' })
      .expect(200);
  });
  it('rejeita dados inválidos sem criar conta', async () => {
    await request(app.getHttpServer())
      .post('/accounts')
      .send({ email: 'invalido', password: 'curta' })
      .expect(400);
    await request(app.getHttpServer())
      .post('/accounts')
      .send({
        name: '   ',
        email: 'valid@example.com',
        password: 'password123',
      })
      .expect(400);
    await request(app.getHttpServer())
      .post('/accounts')
      .send({ email: 'valid@example.com', password: 'password123' })
      .expect(400);
    expect(accounts.items).toHaveLength(0);
  });
});
