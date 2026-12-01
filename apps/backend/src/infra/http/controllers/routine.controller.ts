import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser } from '../../auth/current-user-decorator.ts';
import type { UserPayload } from '../../auth/jwt.strategy.ts';
import { ZodValidationPipe } from '../pipes/zod-validation-pipe.ts';
import { RoutineService } from '../../../domain/routine/application/routine-service.ts';
const date = z.iso.date();
const taskSchema = z.object({
  title: z.string().trim().min(1).max(120),
  date,
  time: z.union([z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), z.null()]),
  icon: z.enum(['star', 'home', 'food', 'health', 'work', 'walk']),
  steps: z.array(z.string().trim().min(1).max(160)).max(30),
  daily: z.boolean(),
});
const editSchema = z.object({
  occurrenceDate: date,
  scope: z.enum(['one', 'future']),
  task: taskSchema,
});
const completeSchema = z.object({ date, completed: z.boolean() });
const removeSchema = z.object({ date, scope: z.enum(['one', 'future']) });
const stepSchema = z.object({
  date,
  step: z.number().int().min(0).max(29),
  completed: z.boolean(),
});
const preferencesSchema = z.object({
  color: z.enum(['blue', 'green', 'violet']),
  textSize: z.enum(['normal', 'large', 'extra-large']),
  contrast: z.enum(['normal', 'high']).default('normal'),
});
@Controller('routine')
export class RoutineController {
  constructor(private readonly routine: RoutineService) {}
  @Get('tasks') list(@CurrentUser() user: UserPayload) {
    return this.routine.list(user.sub);
  }
  @Post('tasks') async create(
    @CurrentUser() user: UserPayload,
    @Body(new ZodValidationPipe(taskSchema)) data: z.infer<typeof taskSchema>,
  ) {
    await this.routine.create(user.sub, data);
    return { ok: true };
  }
  @Put('tasks/:id') async edit(
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(editSchema)) body: z.infer<typeof editSchema>,
  ) {
    if (body.task.date !== body.occurrenceDate) {
      throw new BadRequestException(
        'A data deve corresponder à ocorrência editada.',
      );
    }
    if (
      !(await this.routine.edit(
        user.sub,
        id,
        body.occurrenceDate,
        body.scope,
        body.task,
      ))
    )
      throw new NotFoundException('Tarefa não encontrada.');
    return { ok: true };
  }
  @Patch('tasks/:id/completion') async complete(
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(completeSchema))
    body: z.infer<typeof completeSchema>,
  ) {
    if (!(await this.routine.complete(user.sub, id, body.date, body.completed)))
      throw new NotFoundException('Tarefa não encontrada.');
    return { ok: true };
  }
  @Delete('tasks/:id') async remove(
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
    @Query(new ZodValidationPipe(removeSchema))
    query: z.infer<typeof removeSchema>,
  ) {
    if (!(await this.routine.remove(user.sub, id, query.date, query.scope)))
      throw new NotFoundException('Tarefa não encontrada.');
    return { ok: true };
  }
  @Patch('tasks/:id/steps') async toggleStep(
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(stepSchema)) body: z.infer<typeof stepSchema>,
  ) {
    const result = await this.routine.toggleStep(
      user.sub,
      id,
      body.date,
      body.step,
      body.completed,
    );
    if (result === 'not-found')
      throw new NotFoundException('Tarefa não encontrada.');
    if (result === 'invalid-step')
      throw new BadRequestException('Etapa inexistente nesta tarefa.');
    return { ok: true };
  }
  @Get('preferences') preferences(@CurrentUser() user: UserPayload) {
    return this.routine.preferences(user.sub);
  }
  @Put('preferences') async savePreferences(
    @CurrentUser() user: UserPayload,
    @Body(new ZodValidationPipe(preferencesSchema))
    data: z.infer<typeof preferencesSchema>,
  ) {
    await this.routine.savePreferences(user.sub, data);
    return { ok: true };
  }
}
