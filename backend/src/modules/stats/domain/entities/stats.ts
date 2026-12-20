import { CounterIncrement, StatsEventKey } from '../value-objects';

export class Stats {
  private _visitors: number;
  private readonly _events: Record<string, number>;
  private _updatedAt: Date;

  constructor(
    private readonly _id: string,
    visitors: number,
    updatedAt: Date,
    events: Record<string, number> = {},
  ) {
    if (!_id.trim()) {
      throw new Error('Stats id must not be empty');
    }

    this._visitors = Stats.validCount(visitors, 'Visitors count');
    this._events = Stats.normalizeEvents(events);
    this._updatedAt = updatedAt;
  }

  get id(): string {
    return this._id;
  }

  get visitors(): number {
    return this._visitors;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  get events(): Record<string, number> {
    return { ...this._events };
  }

  registerVisit(): void {
    this._visitors += 1;
    this.touch();
  }

  correctVisitors(count: number): void {
    this._visitors = Stats.validCount(count, 'Visitors count');
    this.touch();
  }

  trackEvent(
    key: StatsEventKey,
    increment: CounterIncrement = CounterIncrement.create(),
  ): void {
    this._events[key.value] = (this._events[key.value] ?? 0) + increment.value;
    this.touch();
  }

  private touch(): void {
    this._updatedAt = new Date();
  }

  private static validCount(value: number, field: string): number {
    if (!Number.isInteger(value) || value < 0) {
      throw new Error(`${field} must be a non-negative integer`);
    }

    return value;
  }

  private static normalizeEvents(
    events: Record<string, number>,
  ): Record<string, number> {
    return Object.fromEntries(
      Object.entries(events).map(([key, value]) => [
        key,
        Stats.validCount(value, `Event "${key}"`),
      ]),
    );
  }
}
