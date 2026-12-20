import { Stats } from '../domain/entities/stats';

/** Primitive-only read model shared by the stats use cases. */
export interface StatsOutput {
  id: string;
  projectsCount: number;
  visitors: number;
  events: Record<string, number>;
  updatedAt: string;
}

export function toStatsOutput(
  stats: Stats,
  projectsCount: number,
): StatsOutput {
  return {
    id: stats.id,
    projectsCount,
    visitors: stats.visitors,
    events: stats.events,
    updatedAt: stats.updatedAt.toISOString(),
  };
}
