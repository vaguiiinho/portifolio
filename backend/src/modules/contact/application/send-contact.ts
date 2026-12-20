import { Contact } from '../domain/entities/contact';
import type { IContactRepository } from '../domain/repositories/i-contact-repository';
import type { IIdGenerator } from '../../../shared/domain/services/i-id-generator';
import { ContactResult, toContactResult } from './contact-result';

export interface SendContactInput {
  name: string;
  email: string;
  message: string;
}

export type SendContactOutput = ContactResult;

export class SendContact {
  constructor(
    private readonly contactRepository: IContactRepository,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(input: SendContactInput): Promise<SendContactOutput> {
    const id = this.idGenerator.generate();
    const createdAt = new Date();

    const contact = new Contact(
      id,
      input.name,
      input.email,
      input.message,
      createdAt,
    );

    return toContactResult(await this.contactRepository.create(contact));
  }
}
