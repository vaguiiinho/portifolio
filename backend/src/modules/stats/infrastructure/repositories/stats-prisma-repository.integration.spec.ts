import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { execSync } from 'child_process';
import { STATS_ROW_ID, StatsPrismaRepository } from './stats-prisma-repository';
import { PrismaService } from '../../../../shared/infrastructure/prisma.service';
import { EnvironmentService } from '../../../../shared/config';
import { CounterIncrement, StatsEventKey } from '../../domain/value-objects';
import { PrismaPublishedProjectsCounter } from '../services/prisma-published-projects-counter';

describe('StatsPrismaRepository (Integration)', () => {
  let container: StartedPostgreSqlContainer;
  let prismaService: PrismaService;
  let repository: StatsPrismaRepository;

  beforeAll(async () => {
    // Start PostgreSQL container
    container = await new PostgreSqlContainer('postgres:15').start();

    const host = container.getHost();
    const port = container.getMappedPort(5432);

    const databaseUrl = `postgresql://test:test@${host}:${port}/test`;

    process.env.DATABASE_URL = databaseUrl;

    execSync('npx prisma db push', {
      stdio: 'inherit',
      env: {
        ...process.env,
        DATABASE_URL: databaseUrl,
      },
    });

    // Create PrismaService
    prismaService = new PrismaService(new EnvironmentService());

    // Create repository
    repository = new StatsPrismaRepository(prismaService);
  }, 60000); // Increase timeout for container startup
  afterAll(async () => {
    if (prismaService) {
      await prismaService.$disconnect();
    }

    if (container) {
      await container.stop();
    }
  });

  beforeEach(async () => {
    await prismaService.stats.deleteMany();
    await prismaService.project.deleteMany();
  });

  it('should find stats, creating default if none exist', async () => {
    const stats = await repository.find();
    expect(stats.id).toBe(STATS_ROW_ID);
    expect(stats.visitors).toBe(0);
    expect(stats.events).toEqual({});
  });

  it('should save corrected visitors', async () => {
    const stats = await repository.find();
    stats.correctVisitors(200);

    const result = await repository.save(stats);

    expect(result.visitors).toBe(200);
  });

  it('increments visitors atomically under concurrency', async () => {
    await Promise.all(
      Array.from({ length: 20 }, () => repository.incrementVisitors()),
    );

    expect((await repository.find()).visitors).toBe(20);
  });

  it('increments event counters atomically under concurrency', async () => {
    const key = StatsEventKey.create('page:home');
    await repository.find();

    await Promise.all(
      Array.from({ length: 20 }, () =>
        repository.incrementEvent(key, CounterIncrement.create(2)),
      ),
    );
    await repository.incrementEvent(
      StatsEventKey.create('cta:contact'),
      CounterIncrement.create(),
    );

    expect((await repository.find()).events).toEqual({
      'page:home': 40,
      'cta:contact': 1,
    });
  });

  it('counts published projects from the projects table', async () => {
    const counter = new PrismaPublishedProjectsCounter(prismaService);
    expect(await counter.count()).toBe(0);

    await prismaService.project.create({
      data: {
        slug: 'case',
        title: 'Case',
        description: 'Desc',
        techStack: ['ts'],
      },
    });

    expect(await counter.count()).toBe(1);
  });
});
