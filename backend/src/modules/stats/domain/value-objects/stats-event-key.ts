const EVENT_KEY_PATTERN = /^[a-z0-9:_/-]+$/i;
const MAX_EVENT_KEY_LENGTH = 120;

export class StatsEventKey {
  private constructor(private readonly _value: string) {}

  static create(raw: string): StatsEventKey {
    const value = raw?.trim() ?? '';

    if (!value) {
      throw new Error('Event key must not be empty');
    }

    if (value.length > MAX_EVENT_KEY_LENGTH) {
      throw new Error(
        `Event key must have at most ${MAX_EVENT_KEY_LENGTH} characters`,
      );
    }

    if (!EVENT_KEY_PATTERN.test(value)) {
      throw new Error('Event key contains invalid characters');
    }

    return new StatsEventKey(value);
  }

  get value(): string {
    return this._value;
  }

  equals(other: StatsEventKey): boolean {
    return this._value === other._value;
  }
}
