export const MAX_COUNTER_INCREMENT = 100;

export class CounterIncrement {
  private constructor(private readonly _value: number) {}

  static create(value = 1): CounterIncrement {
    if (
      !Number.isInteger(value) ||
      value < 1 ||
      value > MAX_COUNTER_INCREMENT
    ) {
      throw new Error(
        `Increment must be an integer between 1 and ${MAX_COUNTER_INCREMENT}`,
      );
    }

    return new CounterIncrement(value);
  }

  get value(): number {
    return this._value;
  }

  equals(other: CounterIncrement): boolean {
    return this._value === other._value;
  }
}
