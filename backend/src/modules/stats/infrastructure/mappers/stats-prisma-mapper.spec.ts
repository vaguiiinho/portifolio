import { Stats } from '../../domain/entities/stats';
import { StatsPrismaMapper } from './stats-prisma-mapper';

describe('StatsPrismaMapper', () => {
  const updatedAt = new Date('2026-01-01T00:00:00.000Z');

  it('maps the domain entity to persistence without the derived projects count', () => {
    const stats = new Stats('1', 3, updatedAt, { 'page:home': 4 });

    expect(StatsPrismaMapper.toPersistence(stats)).toEqual({
      visitors: 3,
      events: { 'page:home': 4 },
      updatedAt,
    });
  });

  it('ignores malformed event payloads coming from the database', () => {
    const stats = StatsPrismaMapper.toDomain({
      id: '1',
      visitors: 7,
      updatedAt,
      events: { 'page:home': 2, broken: 'x', nested: { a: 1 } },
    });

    expect(stats.visitors).toBe(7);
    expect(stats.events).toEqual({ 'page:home': 2 });
  });

  it('falls back to empty events when the column is not an object', () => {
    const stats = StatsPrismaMapper.toDomain({
      id: '1',
      visitors: 0,
      updatedAt,
      events: [1, 2],
    });

    expect(stats.events).toEqual({});
  });
});
