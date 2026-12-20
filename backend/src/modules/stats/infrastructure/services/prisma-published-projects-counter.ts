import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma.service';
import type { IPublishedProjectsCounter } from '../../domain/services/i-published-projects-counter';

@Injectable()
export class PrismaPublishedProjectsCounter implements IPublishedProjectsCounter {
  constructor(private readonly prisma: PrismaService) {}

  count(): Promise<number> {
    return this.prisma.project.count();
  }
}
