import { Module } from '@nestjs/common';
import { StatsController } from './presentation/stats.controller';
import { GetStats } from './application/get-stats';
import { UpdateStats } from './application/update-stats';
import { TrackStatsEvent } from './application/track-stats-event';
import { RegisterVisit } from './application/register-visit';
import { StatsPrismaRepository } from './infrastructure/repositories/stats-prisma-repository';
import { PrismaPublishedProjectsCounter } from './infrastructure/services/prisma-published-projects-counter';
import type { IStatsRepository } from './domain/repositories/i-stats-repository';
import type { IPublishedProjectsCounter } from './domain/services/i-published-projects-counter';
import {
  PUBLISHED_PROJECTS_COUNTER,
  STATS_REPOSITORY,
} from '../../shared/domain/tokens';
import { RateLimitGuard } from '../../shared/infrastructure';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [StatsController],
  providers: [
    RateLimitGuard,
    { provide: STATS_REPOSITORY, useClass: StatsPrismaRepository },
    {
      provide: PUBLISHED_PROJECTS_COUNTER,
      useClass: PrismaPublishedProjectsCounter,
    },
    {
      provide: GetStats,
      useFactory: (
        repository: IStatsRepository,
        counter: IPublishedProjectsCounter,
      ) => new GetStats(repository, counter),
      inject: [STATS_REPOSITORY, PUBLISHED_PROJECTS_COUNTER],
    },
    {
      provide: UpdateStats,
      useFactory: (
        repository: IStatsRepository,
        counter: IPublishedProjectsCounter,
      ) => new UpdateStats(repository, counter),
      inject: [STATS_REPOSITORY, PUBLISHED_PROJECTS_COUNTER],
    },
    {
      provide: TrackStatsEvent,
      useFactory: (repository: IStatsRepository) =>
        new TrackStatsEvent(repository),
      inject: [STATS_REPOSITORY],
    },
    {
      provide: RegisterVisit,
      useFactory: (repository: IStatsRepository) =>
        new RegisterVisit(repository),
      inject: [STATS_REPOSITORY],
    },
  ],
})
export class StatsModule {}
