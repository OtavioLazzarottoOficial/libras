import { RoutineController } from './controllers/routine.controller.ts';
import { RoutineService } from '../../domain/routine/application/routine-service.ts';
import { RoutineRepository } from '../../domain/routine/application/routine-repository.ts';
import { PrismaRoutineRepository } from '../database/prisma/repositories/prisma-routine-repository.ts';
import { AccountController } from './controllers/account.controller.ts';
import { RegisterAccount } from '../../domain/auth/application/usecases/register-account.ts';
import { LoginAccount } from '../../domain/auth/application/usecases/login-account.ts';
import { AccountsRepository } from '../../domain/auth/application/repositories/accounts-repository.ts';
import { PrismaAccountsRepository } from '../database/prisma/repositories/prisma-accounts-repository.ts';
import { ConnectionController } from './connection.controller.ts';
import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module.ts';
import { AppController } from './app.controller.ts';
import { HealthController } from './controllers/health.controller.ts';
import { CryptographyModule } from '../cryptography/cryptography.module.ts';

@Module({
  imports: [DatabaseModule, CryptographyModule],
  controllers: [
    ConnectionController,
    AppController,
    HealthController,
    AccountController,
    RoutineController,
  ],
  providers: [
    RoutineService,
    { provide: RoutineRepository, useClass: PrismaRoutineRepository },
    RegisterAccount,
    LoginAccount,
    { provide: AccountsRepository, useClass: PrismaAccountsRepository },
  ],
})
export class HttpModule {}
