import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma.service';
import { Stats } from '../../domain/entities/stats';
import { IStatsRepository } from '../../domain/repositories/i-stats-repository';
import { CounterIncrement, StatsEventKey } from '../../domain/value-objects';
import { StatsPrismaMapper } from '../mappers/stats-prisma-mapper';

/** The portfolio keeps a single aggregated stats row. */
export const STATS_ROW_ID = '1';

@Injectable()
export class StatsPrismaRepository implements IStatsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async find(): Promise<Stats> {
    return StatsPrismaMapper.toDomain(await this.ensureRow());
  }

  async save(stats: Stats): Promise<Stats> {
    const saved = await this.prisma.stats.update({
      where: { id: stats.id },
      data: StatsPrismaMapper.toPersistence(stats),
    });

    return StatsPrismaMapper.toDomain(saved);
  }

  async incrementVisitors(): Promise<void> {
    await this.prisma.stats.upsert({
      where: { id: STATS_ROW_ID },
      create: { id: STATS_ROW_ID, visitors: 1, events: {} },
      update: { visitors: { increment: 1 } },
    });
  }

  async incrementEvent(
    key: StatsEventKey,
    increment: CounterIncrement,
  ): Promise<void> {
    await this.ensureRow();
    // Raw SQL keeps the JSONB increment atomic (no read-modify-write race).
    await this.prisma.$executeRaw`
      UPDATE "stats"
      SET "events" = jsonb_set(
            "events",
            ARRAY[${key.value}]::text[],
            to_jsonb(COALESCE(("events" ->> ${key.value})::int, 0) + ${increment.value}::int),
            true
          ),
          "updatedAt" = NOW()
      WHERE "id" = ${STATS_ROW_ID}
    `;
  }

  private ensureRow() {
    return this.prisma.stats.upsert({
      where: { id: STATS_ROW_ID },
      create: { id: STATS_ROW_ID, visitors: 0, events: {} },
      update: {},
    });
  }
}
