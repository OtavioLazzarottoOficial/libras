import { Account } from '../../../../domain/auth/enterprise/account.ts';
import { UniqueEntityID } from '../../../../core/entities/unique-entity-id.ts';

export class AccountMapper {
  static toDomain(row: {
    id: string;
    name: string | null;
    email: string;
    passwordHash: string;
  }) {
    return Account.create(
      { name: row.name, email: row.email, passwordHash: row.passwordHash },
      new UniqueEntityID(row.id),
    );
  }
  static toPrisma(account: Account) {
    return {
      id: account.id.toString(),
      name: account.name,
      email: account.email,
      passwordHash: account.passwordHash,
    };
  }
}
