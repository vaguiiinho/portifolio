import { Stats } from '../entities/stats';
import { CounterIncrement, StatsEventKey } from '../value-objects';

export interface IStatsRepository {
  find(): Promise<Stats>;
  save(stats: Stats): Promise<Stats>;
  /** Atomically increments the visitors counter (safe under concurrency). */
  incrementVisitors(): Promise<void>;
  /** Atomically increments a single event counter (safe under concurrency). */
  incrementEvent(
    key: StatsEventKey,
    increment: CounterIncrement,
  ): Promise<void>;
}
