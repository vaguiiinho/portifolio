import type { IStatsRepository } from '../domain/repositories/i-stats-repository';

export type RegisterVisitInput = void;
export type RegisterVisitOutput = void;

export class RegisterVisit {
  constructor(private readonly statsRepository: IStatsRepository) {}

  async execute(): Promise<RegisterVisitOutput> {
    await this.statsRepository.incrementVisitors();
  }
}
