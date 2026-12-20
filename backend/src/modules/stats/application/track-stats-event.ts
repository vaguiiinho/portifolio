import type { IStatsRepository } from '../domain/repositories/i-stats-repository';
import { CounterIncrement, StatsEventKey } from '../domain/value-objects';

export interface TrackStatsEventInput {
  key: string;
  increment?: number;
}

export type TrackStatsEventOutput = void;

export class TrackStatsEvent {
  constructor(private readonly statsRepository: IStatsRepository) {}

  async execute(input: TrackStatsEventInput): Promise<TrackStatsEventOutput> {
    const key = StatsEventKey.create(input.key);
    const increment = CounterIncrement.create(input.increment);

    await this.statsRepository.incrementEvent(key, increment);
  }
}
