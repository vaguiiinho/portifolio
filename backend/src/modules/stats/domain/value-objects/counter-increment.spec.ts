import { CounterIncrement, MAX_COUNTER_INCREMENT } from './counter-increment';

describe('CounterIncrement', () => {
  it('defaults to one', () => {
    expect(CounterIncrement.create().value).toBe(1);
  });

  it.each([0, -1, 1.5, MAX_COUNTER_INCREMENT + 1, Number.NaN])(
    'rejects %p',
    (value) => {
      expect(() => CounterIncrement.create(value)).toThrow();
    },
  );

  it('compares by value', () => {
    expect(CounterIncrement.create(2).equals(CounterIncrement.create(2))).toBe(
      true,
    );
  });
});
