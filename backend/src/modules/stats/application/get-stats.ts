import type { IStatsRepository } from '../domain/repositories/i-stats-repository';
import type { IPublishedProjectsCounter } from '../domain/services/i-published-projects-counter';
import { StatsOutput, toStatsOutput } from './stats-output';

export type GetStatsInput = void;
export type GetStatsOutput = StatsOutput;

export class GetStats {
  constructor(
    private readonly statsRepository: IStatsRepository,
    private readonly publishedProjects: IPublishedProjectsCounter,
  ) {}

  async execute(): Promise<GetStatsOutput> {
    const [stats, projectsCount] = await Promise.all([
      this.statsRepository.find(),
      this.publishedProjects.count(),
    ]);

    return toStatsOutput(stats, projectsCount);
  }
}
