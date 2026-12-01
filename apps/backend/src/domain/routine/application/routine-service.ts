import { Injectable } from '@nestjs/common';
import {
  RoutineRepository,
  type TaskData,
  type Preferences,
  type Scope,
} from './routine-repository.ts';
@Injectable()
export class RoutineService {
  constructor(private readonly repository: RoutineRepository) {}
  list(accountId: string) {
    return this.repository.list(accountId);
  }
  create(accountId: string, data: TaskData) {
    return this.repository.create(accountId, data);
  }
  edit(
    accountId: string,
    id: string,
    date: string,
    scope: Scope,
    data: TaskData,
  ) {
    return this.repository.edit(accountId, id, date, scope, data);
  }
  remove(accountId: string, id: string, date: string, scope: Scope) {
    return this.repository.remove(accountId, id, date, scope);
  }
  toggleStep(
    accountId: string,
    id: string,
    date: string,
    step: number,
    completed: boolean,
  ) {
    return this.repository.toggleStep(accountId, id, date, step, completed);
  }
  complete(accountId: string, id: string, date: string, completed: boolean) {
    return this.repository.complete(accountId, id, date, completed);
  }
  preferences(accountId: string) {
    return this.repository.getPreferences(accountId);
  }
  savePreferences(accountId: string, data: Preferences) {
    return this.repository.savePreferences(accountId, data);
  }
}
