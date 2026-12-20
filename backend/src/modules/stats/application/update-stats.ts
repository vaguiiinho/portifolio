import type { IStatsRepository } from '../domain/repositories/i-stats-repository';
import type { IPublishedProjectsCounter } from '../domain/services/i-published-projects-counter';
import { StatsOutput, toStatsOutput } from './stats-output';

export interface UpdateStatsInput {
  visitors?: number;
}

export type UpdateStatsOutput = StatsOutput;

/** Administrative correction of manually maintained counters. */
export class UpdateStats {
  constructor(
    private readonly statsRepository: IStatsRepository,
    private readonly publishedProjects: IPublishedProjectsCounter,
  ) {}

  async execute(input: UpdateStatsInput): Promise<UpdateStatsOutput> {
    const stats = await this.statsRepository.find();

    if (input.visitors !== undefined) {
      stats.correctVisitors(input.visitors);
    }

    const [saved, projectsCount] = await Promise.all([
      this.statsRepository.save(stats),
      this.publishedProjects.count(),
    ]);

    return toStatsOutput(saved, projectsCount);
  }
}
