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
      expect(preferences.body).toEqual({
        color: 'green',
        textSize: 'large',
        contrast: 'normal',
      });
      await request(app.getHttpServer()).get('/routine/tasks').expect(401);
    });

    async function createTask(
      auth: string,
      data: Partial<typeof task> & { title: string },
    ) {
      await request(app.getHttpServer())
        .post('/routine/tasks')
        .auth(auth, { type: 'bearer' })
        .send({ ...task, ...data })
        .expect(201);
      const list = await request(app.getHttpServer())
        .get('/routine/tasks')
        .auth(auth, { type: 'bearer' })
        .expect(200);
      return (list.body as { id: string; title: string }[]).find(
        (item) => item.title === data.title,
      )!.id;
    }
    async function listTasks(auth: string) {
      const list = await request(app.getHttpServer())
        .get('/routine/tasks')
        .auth(auth, { type: 'bearer' })
        .expect(200);
      return list.body as {
        id: string;
        title: string;
        endDate: string | null;
        occurrences: {
          date: string;
          completed: boolean;
          deleted: boolean;
          completedSteps: number[];
        }[];
      }[];
    }
    function remove(auth: string, id: string, date: string, scope: string) {
      return request(app.getHttpServer())
        .delete('/routine/tasks/' + id)
        .query({ date, scope })
        .auth(auth, { type: 'bearer' });
    }
    function toggleStep(
      id: string,
      date: string,
      step: number,
      completed: boolean,
    ) {
      return request(app.getHttpServer())
        .patch('/routine/tasks/' + id + '/steps')
        .auth(token, { type: 'bearer' })
        .send({ date, step, completed });
    }

    it('exclui tarefa avulsa, um dia ou os próximos dias de tarefa diária', async () => {
      const single = await createTask(token, {
        title: 'Avulsa',
        date: '2026-12-10',
        daily: false,
      });
      await remove(otherToken, single, '2026-12-10', 'one').expect(404);
      await remove(token, single, '2026-12-11', 'one').expect(404);
      await remove(token, single, '2026-12-10', 'one').expect(200);
      expect((await listTasks(token)).some((t) => t.id === single)).toBe(
        false,
      );

      const daily = await createTask(token, {
        title: 'Diária para excluir',
        date: '2026-12-10',
      });
      await request(app.getHttpServer())
        .patch('/routine/tasks/' + daily + '/completion')
        .auth(token, { type: 'bearer' })
        .send({ date: '2026-12-10', completed: true })
        .expect(200);
      await remove(token, daily, '2026-12-11', 'one').expect(200);
      await remove(token, daily, '2026-12-11', 'one').expect(404);
      await request(app.getHttpServer())
        .patch('/routine/tasks/' + daily + '/completion')
        .auth(token, { type: 'bearer' })
        .send({ date: '2026-12-11', completed: true })
        .expect(404);
      let found = (await listTasks(token)).find((t) => t.id === daily)!;
      expect(found.endDate).toBeNull();
      expect(found.occurrences).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ date: '2026-12-11', deleted: true }),
        ]),
      );

      await remove(token, daily, '2026-12-13', 'future').expect(200);
      found = (await listTasks(token)).find((t) => t.id === daily)!;
      expect(found.endDate).toBe('2026-12-12');
      expect(found.occurrences).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ date: '2026-12-10', completed: true }),
        ]),
      );

      await remove(token, daily, '2026-12-10', 'future').expect(200);
      expect((await listTasks(token)).some((t) => t.id === daily)).toBe(false);
    });

    it('marca etapas por dia, conclui automaticamente e reinicia ao editar', async () => {
      const id = await createTask(token, {
        title: 'Com etapas',
        date: '2026-12-20',
        steps: ['Primeira', 'Segunda', 'Terceira'],
      });
      await toggleStep(id, '2026-12-20', 3, true).expect(400);
      await request(app.getHttpServer())
        .patch('/routine/tasks/' + id + '/steps')
        .auth(otherToken, { type: 'bearer' })
        .send({ date: '2026-12-20', step: 0, completed: true })
        .expect(404);

      await toggleStep(id, '2026-12-20', 1, true).expect(200);
      let occurrences = (await listTasks(token)).find((t) => t.id === id)!
        .occurrences;
      expect(occurrences).toEqual([
        expect.objectContaining({
          date: '2026-12-20',
          completedSteps: [1],
          completed: false,
        }),
      ]);

      await toggleStep(id, '2026-12-20', 0, true).expect(200);
      await toggleStep(id, '2026-12-20', 2, true).expect(200);
      occurrences = (await listTasks(token)).find((t) => t.id === id)!
        .occurrences;
      expect(occurrences[0]).toMatchObject({
        completedSteps: [0, 1, 2],
        completed: true,
      });

      await toggleStep(id, '2026-12-20', 2, false).expect(200);
      occurrences = (await listTasks(token)).find((t) => t.id === id)!
        .occurrences;
      expect(occurrences[0]).toMatchObject({
        completedSteps: [0, 1],
        completed: false,
      });

      await request(app.getHttpServer())
        .patch('/routine/tasks/' + id + '/completion')
        .auth(token, { type: 'bearer' })
        .send({ date: '2026-12-21', completed: true })
        .expect(200);
      await toggleStep(id, '2026-12-22', 0, true).expect(200);
      occurrences = (await listTasks(token)).find((t) => t.id === id)!
        .occurrences;
      expect(occurrences).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            date: '2026-12-21',
            completed: true,
            completedSteps: [],
          }),
          expect.objectContaining({ date: '2026-12-22', completedSteps: [0] }),
        ]),
      );

      await request(app.getHttpServer())
        .put('/routine/tasks/' + id)
        .auth(token, { type: 'bearer' })
        .send({
          occurrenceDate: '2026-12-20',
          scope: 'one',
          task: { ...task, date: '2026-12-20', steps: ['Nova etapa'] },
        })
        .expect(200);
      occurrences = (await listTasks(token)).find((t) => t.id === id)!
        .occurrences;
      expect(occurrences).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ date: '2026-12-20', completedSteps: [] }),
          expect.objectContaining({ date: '2026-12-22', completedSteps: [0] }),
        ]),
      );

      await remove(token, id, '2026-12-22', 'one').expect(200);
      await toggleStep(id, '2026-12-22', 0, false).expect(404);
    });

    it('salva a preferência de alto contraste', async () => {
      await request(app.getHttpServer())
        .put('/routine/preferences')
        .auth(token, { type: 'bearer' })
        .send({ color: 'violet', textSize: 'extra-large', contrast: 'high' })
        .expect(200);
      await request(app.getHttpServer())
        .put('/routine/preferences')
        .auth(token, { type: 'bearer' })
        .send({ color: 'violet', textSize: 'normal', contrast: 'max' })
        .expect(400);
      const preferences = await request(app.getHttpServer())
        .get('/routine/preferences')
        .auth(token, { type: 'bearer' })
        .expect(200);
      expect(preferences.body).toEqual({
        color: 'violet',
        textSize: 'extra-large',
        contrast: 'high',
      });
    });
  },
);
