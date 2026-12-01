import { Injectable } from '@nestjs/common';
import {
  RoutineRepository,
  type TaskData,
  type Preferences,
  type Scope,
  type StepResult,
  type TaskSeries,
} from '../../../../domain/routine/application/routine-repository.ts';
import { PrismaService } from '../prisma.service.ts';

function previousDay(date: string) {
  const d = new Date(date + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
type SeriesWindow = {
  startDate: string;
  endDate: string | null;
  daily: boolean;
};
function occursOn(task: SeriesWindow, date: string) {
  return (
    date >= task.startDate &&
    (!task.endDate || date <= task.endDate) &&
    (task.daily || date === task.startDate)
  );
}
function stepIndexes(value: unknown, length: number) {
  return Array.isArray(value)
    ? value.filter(
        (item): item is number =>
          Number.isInteger(item) && item >= 0 && item < length,
      )
    : [];
}
function sameSteps(a: unknown, b: string[]) {
  return JSON.stringify(a) === JSON.stringify(b);
}
@Injectable()
export class PrismaRoutineRepository extends RoutineRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }
  async list(accountId: string): Promise<TaskSeries[]> {
    const tasks = await this.prisma.routineTask.findMany({
      where: { accountId },
      include: { occurrences: true },
      orderBy: { startDate: 'asc' },
    });
    return tasks.map((task) => ({
      id: task.id,
      startDate: task.startDate,
      endDate: task.endDate,
      title: task.title,
      time: task.time,
      icon: task.icon,
      daily: task.daily,
      steps: task.steps as string[],
      occurrences: task.occurrences.map((item) => {
        const steps = item.hasOverride
          ? (item.steps as string[])
          : (task.steps as string[]);
        return {
          date: item.date,
          title: item.hasOverride ? item.title! : task.title,
          time: item.hasOverride ? item.time : task.time,
          icon: item.hasOverride ? item.icon! : task.icon,
          steps,
          completed: item.completed,
          deleted: item.deleted,
          completedSteps: stepIndexes(item.completedSteps, steps.length),
        };
      }),
    }));
  }
  async create(accountId: string, data: TaskData) {
    await this.prisma.routineTask.create({
      data: {
        accountId,
        startDate: data.date,
        title: data.title,
        time: data.time,
        icon: data.icon,
        steps: data.steps,
        daily: data.daily,
      },
    });
  }
  async edit(
    accountId: string,
    id: string,
    date: string,
    scope: Scope,
    data: TaskData,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const task = await tx.routineTask.findFirst({ where: { id, accountId } });
      if (!task || !occursOn(task, date) || task.daily !== data.daily)
        return false;
      const current = await tx.routineOccurrence.findUnique({
        where: { taskId_date: { taskId: id, date } },
      });
      if (current?.deleted) return false;
      const seriesStepsChanged = !sameSteps(task.steps, data.steps);
      if (scope === 'one' && task.daily) {
        const effectiveSteps = current?.hasOverride
          ? current.steps
          : task.steps;
        const resetSteps = !sameSteps(effectiveSteps, data.steps);
        await tx.routineOccurrence.upsert({
          where: { taskId_date: { taskId: id, date } },
          create: {
            taskId: id,
            date,
            title: data.title,
            time: data.time,
            icon: data.icon,
            steps: data.steps,
            hasOverride: true,
          },
          update: {
            title: data.title,
            time: data.time,
            icon: data.icon,
            steps: data.steps,
            hasOverride: true,
            ...(resetSteps ? { completedSteps: [] } : {}),
          },
        });
      } else if (date === task.startDate || !task.daily) {
        await tx.routineTask.update({
          where: { id },
          data: {
            title: data.title,
            time: data.time,
            icon: data.icon,
            steps: data.steps,
            daily: data.daily,
            startDate: data.date,
          },
        });
        await this.resetFutureSteps(tx, id, date, seriesStepsChanged);
        await tx.routineOccurrence.updateMany({
          where: { taskId: id, date: { gte: date } },
          data: { hasOverride: false },
        });
      } else {
        const newTask = await tx.routineTask.create({
          data: {
            accountId,
            startDate: date,
            endDate: task.endDate,
            title: data.title,
            time: data.time,
            icon: data.icon,
            steps: data.steps,
            daily: data.daily,
          },
        });
        await tx.routineTask.update({
          where: { id },
          data: { endDate: previousDay(date) },
        });
        await tx.routineOccurrence.updateMany({
          where: { taskId: id, date: { gte: date } },
          data: { taskId: newTask.id },
        });
        await this.resetFutureSteps(tx, newTask.id, date, seriesStepsChanged);
        await tx.routineOccurrence.updateMany({
          where: { taskId: newTask.id, date: { gte: date } },
          data: { hasOverride: false },
        });
      }
      return true;
    });
  }
  /** Reinicia as etapas feitas das ocorrências cujas etapas mudam com a edição. */
  private async resetFutureSteps(
    tx: Parameters<Parameters<PrismaService['$transaction']>[0]>[0],
    taskId: string,
    date: string,
    seriesStepsChanged: boolean,
  ) {
    await tx.routineOccurrence.updateMany({
      where: {
        taskId,
        date: { gte: date },
        ...(seriesStepsChanged ? {} : { hasOverride: true }),
      },
      data: { completedSteps: [] },
    });
  }
  async remove(accountId: string, id: string, date: string, scope: Scope) {
    return this.prisma.$transaction(async (tx) => {
      const task = await tx.routineTask.findFirst({ where: { id, accountId } });
      if (!task || !occursOn(task, date)) return false;
      const current = await tx.routineOccurrence.findUnique({
        where: { taskId_date: { taskId: id, date } },
      });
      if (current?.deleted) return false;
      if (!task.daily || (scope === 'future' && date === task.startDate)) {
        await tx.routineTask.delete({ where: { id } });
      } else if (scope === 'one') {
        await tx.routineOccurrence.upsert({
          where: { taskId_date: { taskId: id, date } },
          create: { taskId: id, date, deleted: true },
          update: { deleted: true },
        });
      } else {
        await tx.routineTask.update({
          where: { id },
          data: { endDate: previousDay(date) },
        });
        await tx.routineOccurrence.deleteMany({
          where: { taskId: id, date: { gte: date } },
        });
      }
      return true;
    });
  }
  async toggleStep(
    accountId: string,
    id: string,
    date: string,
    step: number,
    completed: boolean,
  ): Promise<StepResult> {
    return this.prisma.$transaction(async (tx) => {
      const task = await tx.routineTask.findFirst({ where: { id, accountId } });
      if (!task || !occursOn(task, date)) return 'not-found';
      const current = await tx.routineOccurrence.findUnique({
        where: { taskId_date: { taskId: id, date } },
      });
      if (current?.deleted) return 'not-found';
      const steps = (
        current?.hasOverride ? current.steps : task.steps
      ) as string[];
      if (step >= steps.length) return 'invalid-step';
      const done = new Set(
        stepIndexes(current?.completedSteps, steps.length),
      );
      if (completed) done.add(step);
      else done.delete(step);
      const completedSteps = [...done].sort((a, b) => a - b);
      let taskCompleted = current?.completed ?? false;
      if (!completed) taskCompleted = false;
      else if (completedSteps.length === steps.length) taskCompleted = true;
      await tx.routineOccurrence.upsert({
        where: { taskId_date: { taskId: id, date } },
        create: { taskId: id, date, completedSteps, completed: taskCompleted },
        update: { completedSteps, completed: taskCompleted },
      });
      return 'ok';
    });
  }
  async complete(
    accountId: string,
    id: string,
    date: string,
    completed: boolean,
  ) {
    const task = await this.prisma.routineTask.findFirst({
      where: { id, accountId },
    });
    if (!task || !occursOn(task, date)) return false;
    const current = await this.prisma.routineOccurrence.findUnique({
      where: { taskId_date: { taskId: id, date } },
    });
    if (current?.deleted) return false;
    await this.prisma.routineOccurrence.upsert({
      where: { taskId_date: { taskId: id, date } },
      create: { taskId: id, date, completed },
      update: { completed },
    });
    return true;
  }
  async getPreferences(accountId: string): Promise<Preferences> {
    const preference = await this.prisma.preference.findUnique({
      where: { accountId },
    });
    return preference
      ? {
          color: preference.color as Preferences['color'],
          textSize: preference.textSize as Preferences['textSize'],
          contrast: preference.contrast as Preferences['contrast'],
        }
      : { color: 'blue', textSize: 'normal', contrast: 'normal' };
  }
  async savePreferences(accountId: string, data: Preferences) {
    await this.prisma.preference.upsert({
      where: { accountId },
      create: { accountId, ...data },
      update: data,
    });
  }
}
