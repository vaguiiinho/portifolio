import { Module } from '@nestjs/common';
import { ContactController } from './presentation/contact.controller';
import { SendContact } from './application/send-contact';
import { ContactPrismaRepository } from './infrastructure/repositories/contact-prisma-repository';
import { IdentifiersModule, RateLimitGuard } from '../../shared/infrastructure';
import { CONTACT_REPOSITORY, ID_GENERATOR } from '../../shared/domain/tokens';
import type { IContactRepository } from './domain/repositories/i-contact-repository';
import type { IIdGenerator } from '../../shared/domain/services/i-id-generator';

@Module({
  imports: [IdentifiersModule],
  controllers: [ContactController],
  providers: [
    {
      provide: SendContact,
      useFactory: (repo: IContactRepository, ids: IIdGenerator) =>
        new SendContact(repo, ids),
      inject: [CONTACT_REPOSITORY, ID_GENERATOR],
    },
    RateLimitGuard,
    {
      provide: CONTACT_REPOSITORY,
      useClass: ContactPrismaRepository,
    },
  ],
})
export class ContactModule {}
