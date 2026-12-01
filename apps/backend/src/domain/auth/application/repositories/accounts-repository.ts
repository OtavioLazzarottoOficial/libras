import { Injectable } from '@nestjs/common';
import type { Account } from '../../enterprise/account.ts';

@Injectable()
export abstract class AccountsRepository {
  abstract findByEmail(email: string): Promise<Account | null>;
  abstract create(account: Account): Promise<'created' | 'duplicate'>;
}
