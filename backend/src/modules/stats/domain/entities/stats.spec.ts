import { Stats } from './stats';
import { CounterIncrement, StatsEventKey } from '../value-objects';

describe('Stats', () => {
  const updatedAt = new Date('2026-01-01T00:00:00.000Z');

  it('creates a valid snapshot', () => {
    const stats = new Stats('1', 10, updatedAt, { 'page:home': 2 });

    expect(stats.id).toBe('1');
    expect(stats.visitors).toBe(10);
    expect(stats.events).toEqual({ 'page:home': 2 });
  });

  it('rejects empty ids and invalid counters', () => {
    expect(() => new Stats(' ', 0, updatedAt)).toThrow();
    expect(() => new Stats('1', -1, updatedAt)).toThrow();
    expect(() => new Stats('1', 0, updatedAt, { bad: -2 })).toThrow();
  });

  it('registers a visit', () => {
    const stats = new Stats('1', 10, updatedAt);
    stats.registerVisit();

    expect(stats.visitors).toBe(11);
    expect(stats.updatedAt.getTime()).toBeGreaterThan(updatedAt.getTime());
  });

  it('corrects visitors with validation', () => {
    const stats = new Stats('1', 10, updatedAt);
    stats.correctVisitors(42);

    expect(stats.visitors).toBe(42);
    expect(() => stats.correctVisitors(-1)).toThrow();
  });

  it('tracks events by key and increment', () => {
    const stats = new Stats('1', 0, updatedAt, { 'cta:x': 1 });
    stats.trackEvent(StatsEventKey.create('cta:x'), CounterIncrement.create(2));
    stats.trackEvent(StatsEventKey.create('page:home'));

    expect(stats.events).toEqual({ 'cta:x': 3, 'page:home': 1 });
  });

  it('does not expose mutable events', () => {
    const stats = new Stats('1', 0, updatedAt, { a: 1 });
    stats.events.a = 99;

    expect(stats.events.a).toBe(1);
  });
});
