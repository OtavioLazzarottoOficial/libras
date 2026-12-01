import { Entity } from '../../../core/entities/entity.ts';
import { UniqueEntityID } from '../../../core/entities/unique-entity-id.ts';

export class Account extends Entity<{
  name: string | null;
  email: string;
  passwordHash: string;
}> {
  get name() {
    return this.props.name;
  }
  get email() {
    return this.props.email;
  }
  get passwordHash() {
    return this.props.passwordHash;
  }
  static create(
    props: { name: string | null; email: string; passwordHash: string },
    id?: UniqueEntityID,
  ) {
    return new Account(props, id);
  }
}
