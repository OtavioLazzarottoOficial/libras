import { Injectable } from '@nestjs/common';
import { AccountsRepository } from '../../../../domain/auth/application/repositories/accounts-repository.ts';
import type { Account } from '../../../../domain/auth/enterprise/account.ts';
import { PrismaService } from '../prisma.service.ts';
import { AccountMapper } from '../mappers/account-mapper.ts';
import { handleAccountWrite } from '../../../errors/prisma/account-write-handler.ts';

@Injectable()
export class PrismaAccountsRepository extends AccountsRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }
  async findByEmail(email: string) {
    const account = await this.prisma.account.findUnique({ where: { email } });
    return account ? AccountMapper.toDomain(account) : null;
  }
  create(account: Account) {
    return handleAccountWrite(() =>
      this.prisma.account.create({ data: AccountMapper.toPrisma(account) }),
    );
  }
}
