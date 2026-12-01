import { randomUUID } from 'node:crypto';
import { hash } from 'bcryptjs';
import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/infra/app.module.ts';
import { PrismaService } from '../src/infra/database/prisma/prisma.service.ts';

describe.skipIf(process.env.RUN_DATABASE_TESTS !== 'true')(
  'rotina com PostgreSQL local',
  () => {
    let app: INestApplication;
    let prisma: PrismaService;
    const accountIds: string[] = [];
    let token: string;
    let otherToken: string;
    const task = {
      title: 'Rotina de teste',
      date: '2026-11-22',
      time: '08:00',
      icon: 'star',
      steps: ['Primeiro passo'],
      daily: true,
    };
    beforeAll(async () => {
      const module = await Test.createTestingModule({
        imports: [AppModule],
      }).compile();
      app = module.createNestApplication();
      await app.init();
      prisma = module.get(PrismaService);
      async function createAccount() {
        const email = randomUUID() + '@example.test';
        const password = 'teste-seguro-123';
        const result = await request(app.getHttpServer())
          .post('/accounts')
          .send({ name: 'Pessoa de teste', email, password })
          .expect(201);
        accountIds.push(result.body.id);
        const persisted = await prisma.account.findUniqueOrThrow({
          where: { id: result.body.id },
        });
        expect(persisted.name).toBe('Pessoa de teste');
        const session = await request(app.getHttpServer())
          .post('/accounts/session')
          .send({ email, password })
          .expect(201);
        return session.body.token as string;
      }
      token = await createAccount();
      otherToken = await createAccount();
    });
    afterAll(async () => {
      if (prisma && accountIds.length)
        await prisma.account.deleteMany({ where: { id: { in: accountIds } } });
      if (app) await app.close();
    });
    it('permite acesso a contas antigas sem nome', async () => {
      const id = randomUUID();
      const email = randomUUID() + '@example.test';
      const password = 'teste-legado-123';
      await prisma.account.create({
        data: { id, email, passwordHash: await hash(password, 8), name: null },
      });
      accountIds.push(id);
      await request(app.getHttpServer())
        .post('/accounts/session')
        .send({ email, password })
        .expect(201);
    });
    it('persiste, restringe a outra conta e mantém conclusões e alterações por dia', async () => {
      await request(app.getHttpServer())
        .post('/routine/tasks')
        .auth(token, { type: 'bearer' })
        .send(task)
        .expect(201);
      const first = await request(app.getHttpServer())
        .get('/routine/tasks')
        .auth(token, { type: 'bearer' })
        .expect(200);
      const id = first.body[0].id as string;
      const other = await request(app.getHttpServer())
        .get('/routine/tasks')
        .auth(otherToken, { type: 'bearer' })
        .expect(200);
      expect(other.body).toEqual([]);
      await request(app.getHttpServer())
        .patch('/routine/tasks/' + id + '/completion')
        .auth(otherToken, { type: 'bearer' })
        .send({ date: '2026-11-22', completed: true })
        .expect(404);
      await request(app.getHttpServer())
        .patch('/routine/tasks/' + id + '/completion')
        .auth(token, { type: 'bearer' })
        .send({ date: '2026-11-22', completed: true })
        .expect(200);
      await request(app.getHttpServer())
        .put('/routine/tasks/' + id)
        .auth(token, { type: 'bearer' })
        .send({
          occurrenceDate: '2026-11-23',
          scope: 'one',
          task: { ...task, date: '2026-11-23', title: 'Apenas um dia' },
        })
        .expect(200);
      let list = await request(app.getHttpServer())
        .get('/routine/tasks')
        .auth(token, { type: 'bearer' })
        .expect(200);
      expect(list.body[0].occurrences).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ date: '2026-11-22', completed: true }),
          expect.objectContaining({
            date: '2026-11-23',
            title: 'Apenas um dia',
          }),
        ]),
      );
      await request(app.getHttpServer())
        .put('/routine/tasks/' + id)
        .auth(token, { type: 'bearer' })
        .send({
          occurrenceDate: '2026-11-24',
          scope: 'future',
          task: { ...task, date: '2026-11-24', title: 'Dias seguintes' },
        })
        .expect(200);
      list = await request(app.getHttpServer())
        .get('/routine/tasks')
        .auth(token, { type: 'bearer' })
        .expect(200);
      expect(list.body).toHaveLength(2);
      expect(list.body[0].endDate).toBe('2026-11-23');
      expect(list.body[1].title).toBe('Dias seguintes');
      await request(app.getHttpServer())
        .put('/routine/preferences')
        .auth(token, { type: 'bearer' })
        .send({ color: 'green', textSize: 'large' })
        .expect(200);
      const preferences = await request(app.getHttpServer())
        .get('/routine/preferences')
        .auth(token, { type: 'bearer' })
        .expect(200);
      expect(preferences.body).toEqual({ color: 'green', textSize: 'large' });
      await request(app.getHttpServer()).get('/routine/tasks').expect(401);
    });
  },
);
