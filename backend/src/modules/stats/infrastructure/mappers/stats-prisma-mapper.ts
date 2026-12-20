import { Stats as PrismaStats } from '../../../../generated/prisma/client';
import { Stats } from '../../domain/entities/stats';

export class StatsPrismaMapper {
  static toDomain(stats: PrismaStats): Stats {
    return new Stats(
      stats.id,
      stats.visitors,
      stats.updatedAt,
      StatsPrismaMapper.toEvents(stats.events),
    );
  }

  static toPersistence(stats: Stats) {
    return {
      visitors: stats.visitors,
      events: stats.events,
      updatedAt: stats.updatedAt,
    };
  }

  private static toEvents(raw: PrismaStats['events']): Record<string, number> {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return {};
    }

    return Object.fromEntries(
      Object.entries(raw).filter(
        (entry): entry is [string, number] => typeof entry[1] === 'number',
      ),
    );
  }
}
