import { Injectable } from '@nestjs/common';
import { left, right, type Either } from '../../../../core/either.ts';
import { Account } from '../../enterprise/account.ts';
import { AccountsRepository } from '../repositories/accounts-repository.ts';
import { HashGenerator } from '../crypthograpy/hash-generator.ts';

@Injectable()
export class RegisterAccount {
  constructor(
    private readonly accounts: AccountsRepository,
    private readonly hasher: HashGenerator,
  ) {}
  async execute(input: {
    name: string;
    email: string;
    password: string;
  }): Promise<Either<'duplicate' | 'invalid-name', { account: Account }>> {
    const name = input.name.trim();
    if (!name || name.length > 120) {
      return left('invalid-name');
    }
    const email = input.email.trim().toLowerCase();
    if (await this.accounts.findByEmail(email)) {
      return left('duplicate');
    }
    const passwordHash = await this.hasher.hash(input.password);
    const account = Account.create({ name, email, passwordHash });
    if ((await this.accounts.create(account)) === 'duplicate') {
      return left('duplicate');
    }
    return right({ account });
  }
}
