import { GetStats } from './get-stats';
import { RegisterVisit } from './register-visit';
import { TrackStatsEvent } from './track-stats-event';
import { UpdateStats } from './update-stats';
import { Stats } from '../domain/entities/stats';
import type { IStatsRepository } from '../domain/repositories/i-stats-repository';
import type { IPublishedProjectsCounter } from '../domain/services/i-published-projects-counter';

describe('Stats use cases', () => {
  const updatedAt = new Date('2026-01-01T00:00:00.000Z');
  let repository: jest.Mocked<IStatsRepository>;
  let counter: jest.Mocked<IPublishedProjectsCounter>;
  let find: jest.Mock;
  let count: jest.Mock;
  let incrementVisitors: jest.Mock;

  beforeEach(() => {
    find = jest.fn();
    count = jest.fn().mockResolvedValue(4);
    incrementVisitors = jest.fn().mockResolvedValue(undefined);
    repository = {
      find,
      save: jest.fn(),
      incrementVisitors,
      incrementEvent: jest.fn().mockResolvedValue(undefined),
    };
    counter = { count };
  });

  describe('GetStats', () => {
    it('derives the published cases from the projects catalogue', async () => {
      repository.find.mockResolvedValue(
        new Stats('1', 120, updatedAt, { 'page:home': 3 }),
      );

      const output = await new GetStats(repository, counter).execute();

      expect(count).toHaveBeenCalledTimes(1);
      expect(output).toEqual({
        id: '1',
        projectsCount: 4,
        visitors: 120,
        events: { 'page:home': 3 },
        updatedAt: '2026-01-01T00:00:00.000Z',
      });
    });
  });

  describe('RegisterVisit', () => {
    it('increments visitors atomically', async () => {
      await new RegisterVisit(repository).execute();

      expect(incrementVisitors).toHaveBeenCalledTimes(1);
      expect(find).not.toHaveBeenCalled();
    });
  });

  describe('TrackStatsEvent', () => {
    it('increments the event atomically with validated values', async () => {
      await new TrackStatsEvent(repository).execute({
        key: ' cta:contact ',
        increment: 2,
      });

      const [key, increment] = repository.incrementEvent.mock.calls[0];
      expect(key.value).toBe('cta:contact');
      expect(increment.value).toBe(2);
    });

    it('defaults the increment to one', async () => {
      await new TrackStatsEvent(repository).execute({ key: 'page:home' });

      expect(repository.incrementEvent.mock.calls[0][1].value).toBe(1);
    });

    it('rejects invalid keys before touching the repository', async () => {
      await expect(
        new TrackStatsEvent(repository).execute({ key: 'bad key' }),
      ).rejects.toThrow();
      expect(repository.incrementEvent.mock.calls).toHaveLength(0);
    });
  });

  describe('UpdateStats', () => {
    it('corrects visitors and keeps events', async () => {
      const stats = new Stats('1', 5, updatedAt, { a: 1 });
      repository.find.mockResolvedValue(stats);
      repository.save.mockImplementation((saved) => Promise.resolve(saved));

      const output = await new UpdateStats(repository, counter).execute({
        visitors: 200,
      });

      expect(output.visitors).toBe(200);
      expect(output.events).toEqual({ a: 1 });
      expect(output.projectsCount).toBe(4);
    });

    it('keeps visitors when not provided', async () => {
      repository.find.mockResolvedValue(new Stats('1', 5, updatedAt));
      repository.save.mockImplementation((saved) => Promise.resolve(saved));

      const output = await new UpdateStats(repository, counter).execute({});

      expect(output.visitors).toBe(5);
    });
  });
});
