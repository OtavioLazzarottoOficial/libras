import { Injectable } from '@nestjs/common';
export type TaskData = {
  title: string;
  date: string;
  time: string | null;
  icon: string;
  steps: string[];
  daily: boolean;
};
export type OccurrenceData = {
  date: string;
  title: string;
  time: string | null;
  icon: string;
  steps: string[];
  completed: boolean;
  deleted: boolean;
  completedSteps: number[];
};
export type TaskSeries = {
  id: string;
  startDate: string;
  endDate: string | null;
  title: string;
  time: string | null;
  icon: string;
  steps: string[];
  daily: boolean;
  occurrences: OccurrenceData[];
};
export type Preferences = {
  color: 'blue' | 'green' | 'violet';
  textSize: 'normal' | 'large' | 'extra-large';
  contrast: 'normal' | 'high';
};
export type Scope = 'one' | 'future';
export type StepResult = 'ok' | 'not-found' | 'invalid-step';
@Injectable()
export abstract class RoutineRepository {
  abstract list(accountId: string): Promise<TaskSeries[]>;
  abstract create(accountId: string, data: TaskData): Promise<void>;
  abstract edit(
    accountId: string,
    id: string,
    date: string,
    scope: Scope,
    data: TaskData,
  ): Promise<boolean>;
  abstract remove(
    accountId: string,
    id: string,
    date: string,
    scope: Scope,
  ): Promise<boolean>;
  abstract toggleStep(
    accountId: string,
    id: string,
    date: string,
    step: number,
    completed: boolean,
  ): Promise<StepResult>;
  abstract complete(
    accountId: string,
    id: string,
    date: string,
    completed: boolean,
  ): Promise<boolean>;
  abstract getPreferences(accountId: string): Promise<Preferences>;
  abstract savePreferences(accountId: string, data: Preferences): Promise<void>;
}
