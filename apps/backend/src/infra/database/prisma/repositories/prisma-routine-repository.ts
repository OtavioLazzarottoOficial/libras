import { Injectable } from '@nestjs/common';
import {
  RoutineRepository,
  type TaskData,
  type Preferences,
  type TaskSeries,
} from '../../../../domain/routine/application/routine-repository.ts';
import { PrismaService } from '../prisma.service.ts';

function previousDay(date: string) {
  const d = new Date(date + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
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
      occurrences: task.occurrences.map((item) => ({
        date: item.date,
        title: item.hasOverride ? item.title! : task.title,
        time: item.hasOverride ? item.time : task.time,
        icon: item.hasOverride ? item.icon! : task.icon,
        steps: item.hasOverride
          ? (item.steps as string[])
          : (task.steps as string[]),
        completed: item.completed,
      })),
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
    scope: 'one' | 'future',
    data: TaskData,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const task = await tx.routineTask.findFirst({ where: { id, accountId } });
      if (
        !task ||
        date < task.startDate ||
        (task.endDate && date > task.endDate) ||
        (!task.daily && date !== task.startDate) ||
        task.daily !== data.daily
      )
        return false;
      if (scope === 'one' && task.daily) {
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
        await tx.routineOccurrence.updateMany({
          where: { taskId: newTask.id, date: { gte: date } },
          data: { hasOverride: false },
        });
      }
      return true;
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
    if (
      !task ||
      date < task.startDate ||
      (task.endDate && date > task.endDate) ||
      (!task.daily && date !== task.startDate)
    )
      return false;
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
        }
      : { color: 'blue', textSize: 'normal' };
  }
  async savePreferences(accountId: string, data: Preferences) {
    await this.prisma.preference.upsert({
      where: { accountId },
      create: { accountId, ...data },
      update: data,
    });
  }
}
