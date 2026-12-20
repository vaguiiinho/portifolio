import { StatsController } from './stats.controller';
import type { GetStats } from '../application/get-stats';
import type { UpdateStats } from '../application/update-stats';
import type { TrackStatsEvent } from '../application/track-stats-event';
import type { RegisterVisit } from '../application/register-visit';
import type { StatsOutput } from '../application/stats-output';

describe('StatsController', () => {
  const output: StatsOutput = {
    id: '1',
    projectsCount: 3,
    visitors: 100,
    events: { 'page:home': 1 },
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  const getStats = { execute: jest.fn() };
  const updateStats = { execute: jest.fn() };
  const trackStatsEvent = { execute: jest.fn() };
  const registerVisit = { execute: jest.fn() };

  const controller = new StatsController(
    getStats as unknown as GetStats,
    updateStats as unknown as UpdateStats,
    trackStatsEvent as unknown as TrackStatsEvent,
    registerVisit as unknown as RegisterVisit,
  );

  beforeEach(() => jest.clearAllMocks());

  it('returns stats with a copy of the events', async () => {
    getStats.execute.mockResolvedValue(output);

    const result = await controller.get();

    expect(result).toEqual(output);
    expect(result.events).not.toBe(output.events);
  });

  it('delegates administrative updates', async () => {
    updateStats.execute.mockResolvedValue({ ...output, visitors: 200 });

    const result = await controller.update({ visitors: 200 });

    expect(updateStats.execute).toHaveBeenCalledWith({ visitors: 200 });
    expect(result.visitors).toBe(200);
  });

  it('tracks events without returning the stats payload', async () => {
    trackStatsEvent.execute.mockResolvedValue(undefined);

    await expect(
      controller.trackEvent({ key: 'cta:contact', increment: 2 }),
    ).resolves.toBeUndefined();
    expect(trackStatsEvent.execute).toHaveBeenCalledWith({
      key: 'cta:contact',
      increment: 2,
    });
  });

  it('registers visits', async () => {
    registerVisit.execute.mockResolvedValue(undefined);

    await expect(controller.visit()).resolves.toBeUndefined();
    expect(registerVisit.execute).toHaveBeenCalledTimes(1);
  });
});
