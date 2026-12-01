import { describe, expect, it } from 'vitest';
import { RegisterAccount } from './register-account.ts';
import { LoginAccount } from './login-account.ts';
import { AccountsRepository } from '../repositories/accounts-repository.ts';
import type { Account } from '../../enterprise/account.ts';
import { HashGenerator } from '../crypthograpy/hash-generator.ts';
import { HashComparer } from '../crypthograpy/hash-comparer.ts';
import { Encrypter } from '../crypthograpy/encrypter.ts';

class Accounts extends AccountsRepository {
  items: Account[] = [];
  async findByEmail(email: string) {
    return this.items.find((item) => item.email === email) ?? null;
  }
  async create(account: Account) {
    if (await this.findByEmail(account.email)) return 'duplicate' as const;
    this.items.push(account);
    return 'created' as const;
  }
}
class Hasher extends HashGenerator {
  async hash(value: string) {
    return 'hash:' + value;
  }
}
class Comparer extends HashComparer {
  async compare(value: string, hash: string) {
    return hash === 'hash:' + value;
  }
}
class Signer extends Encrypter {
  async encrypty(payload: Record<string, unknown>) {
    return String(payload.sub);
  }
}

describe('acesso à conta', () => {
  it('normaliza o email, armazena apenas o hash e rejeita duplicação', async () => {
    const repo = new Accounts();
    const sut = new RegisterAccount(repo, new Hasher());
    const first = await sut.execute({
      name: '  Pessoa Exemplo  ',
      email: '  USER@EXAMPLE.COM ',
      password: 'secret123',
    });
    const second = await sut.execute({
      name: 'Pessoa Exemplo',
      email: 'user@example.com',
      password: 'secret123',
    });
    expect(first.isRight()).toBe(true);
    expect(second.isLeft()).toBe(true);
    expect(repo.items).toHaveLength(1);
    expect(repo.items[0].name).toBe('Pessoa Exemplo');
    expect(repo.items[0].email).toBe('user@example.com');
    expect(repo.items[0].passwordHash).toBe('hash:secret123');
  });
  it('autentica credenciais válidas e rejeita senha incorreta', async () => {
    const repo = new Accounts();
    await new RegisterAccount(repo, new Hasher()).execute({
      name: 'Pessoa Exemplo',
      email: 'user@example.com',
      password: 'secret123',
    });
    const sut = new LoginAccount(repo, new Comparer(), new Signer());
    const good = await sut.execute({
      email: 'USER@example.com',
      password: 'secret123',
    });
    const bad = await sut.execute({
      email: 'user@example.com',
      password: 'wrong',
    });
    expect(good.isRight()).toBe(true);
    expect(bad.isLeft()).toBe(true);
  });
});
