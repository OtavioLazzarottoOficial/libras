import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { z } from 'zod';
import { Public } from '../../auth/public.ts';
import { ZodValidationPipe } from '../pipes/zod-validation-pipe.ts';
import { RegisterAccount } from '../../../domain/auth/application/usecases/register-account.ts';
import { LoginAccount } from '../../../domain/auth/application/usecases/login-account.ts';

const credentials = z.object({
  email: z.string().trim().email().max(254),
  password: z
    .string()
    .min(8)
    .refine(
      (value) => Buffer.byteLength(value, 'utf8') <= 72,
      'A senha deve ter no máximo 72 bytes.',
    ),
});
const registration = credentials.extend({
  name: z.string().trim().min(1).max(120),
});
type Credentials = z.infer<typeof credentials>;
type Registration = z.infer<typeof registration>;

@Controller('accounts')
export class AccountController {
  constructor(
    private readonly register: RegisterAccount,
    private readonly login: LoginAccount,
  ) {}
  @Public()
  @Post()
  async create(@Body(new ZodValidationPipe(registration)) body: Registration) {
    const result = await this.register.execute(body);
    if (result.isLeft() && result.value === 'invalid-name') {
      throw new BadRequestException('Informe um nome válido.');
    }
    if (result.isLeft()) {
      throw new ConflictException('Já existe uma conta com este e-mail.');
    }
    return {
      id: result.value.account.id.toString(),
      name: result.value.account.name,
      email: result.value.account.email,
    };
  }
  @Public()
  @Post('session')
  async session(@Body(new ZodValidationPipe(credentials)) body: Credentials) {
    const result = await this.login.execute(body);
    if (result.isLeft()) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }
    return { token: result.value.token };
  }
}
