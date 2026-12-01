import { Injectable } from '@nestjs/common';
import { left, right, type Either } from '../../../../core/either.ts';
import { AccountsRepository } from '../repositories/accounts-repository.ts';
import { HashComparer } from '../crypthograpy/hash-comparer.ts';
import { Encrypter } from '../crypthograpy/encrypter.ts';

@Injectable()
export class LoginAccount {
  constructor(
    private readonly accounts: AccountsRepository,
    private readonly comparer: HashComparer,
    private readonly encrypter: Encrypter,
  ) {}
  async execute(input: {
    email: string;
    password: string;
  }): Promise<Either<'invalid-credentials', { token: string }>> {
    const account = await this.accounts.findByEmail(
      input.email.trim().toLowerCase(),
    );
    if (
      !account ||
      !(await this.comparer.compare(input.password, account.passwordHash))
    ) {
      return left('invalid-credentials');
    }
    const token = await this.encrypter.encrypty({ sub: account.id.toString() });
    return right({ token });
  }
}
