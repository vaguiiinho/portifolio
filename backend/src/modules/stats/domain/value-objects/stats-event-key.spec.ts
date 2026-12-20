import { StatsEventKey } from './stats-event-key';

describe('StatsEventKey', () => {
  it('trims and keeps a valid key', () => {
    expect(StatsEventKey.create('  page:home ').value).toBe('page:home');
  });

  it.each(['', '   ', 'page home', 'drop;table', 'a'.repeat(121)])(
    'rejects invalid key %p',
    (raw) => {
      expect(() => StatsEventKey.create(raw)).toThrow();
    },
  );

  it('compares by value', () => {
    expect(
      StatsEventKey.create('cta:x').equals(StatsEventKey.create('cta:x')),
    ).toBe(true);
    expect(
      StatsEventKey.create('cta:x').equals(StatsEventKey.create('cta:y')),
    ).toBe(false);
  });
});
