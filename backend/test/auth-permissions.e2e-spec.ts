import { Test, TestingModule } from '@nestjs/testing';
import { GlobalExceptionFilter } from '../src/shared/infrastructure/global-exception.filter';
import {
  INestApplication,
  UnauthorizedException,
  ValidationPipe,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { App } from 'supertest/types';
import { AuthController } from '../src/modules/auth/presentation/auth.controller';
import { ProjectsController } from '../src/modules/projects/presentation/projects.controller';
import { ConfigController } from '../src/modules/config/presentation/config.controller';
import { StatsController } from '../src/modules/stats/presentation/stats.controller';
import { randomUUID } from 'crypto';
import {
  CONFIG_REPOSITORY,
  ID_GENERATOR,
  PASSWORD_HASHER,
  PROJECT_REPOSITORY,
  PUBLISHED_PROJECTS_COUNTER,
  STATS_REPOSITORY,
  TOKEN_SERVICE,
  USER_REPOSITORY,
} from '../src/shared/domain/tokens';
import type { IIdGenerator } from '../src/shared/domain/services/i-id-generator';
import { FindProject } from '../src/modules/projects/application/find-project';
import { FindProjectBySlug } from '../src/modules/projects/application/find-project-by-slug';
import { Login } from '../src/modules/auth/application/login';
import { CreateUser } from '../src/modules/auth/application/create-user';
import { CreateProject } from '../src/modules/projects/application/create-project';
import { ListProjects } from '../src/modules/projects/application/list-projects';
import { UpdateProject } from '../src/modules/projects/application/update-project';
import { DeleteProject } from '../src/modules/projects/application/delete-project';
import { GetConfig } from '../src/modules/config/application/get-config';
import { UpdateConfig } from '../src/modules/config/application/update-config';
import { GetStats } from '../src/modules/stats/application/get-stats';
import { UpdateStats } from '../src/modules/stats/application/update-stats';
import { TrackStatsEvent } from '../src/modules/stats/application/track-stats-event';
import { RegisterVisit } from '../src/modules/stats/application/register-visit';
import type { IPublishedProjectsCounter } from '../src/modules/stats/domain/services/i-published-projects-counter';
import { User, UserRole } from '../src/modules/auth/domain/entities/user';
import type { IUserRepository } from '../src/modules/auth/domain/repositories/i-user-repository';
import type { IPasswordHasher } from '../src/modules/auth/domain/services/i-password-hasher';
import type {
  AuthTokenPayload,
  ITokenService,
} from '../src/modules/auth/domain/services/i-token-service';
import type { IProjectRepository } from '../src/modules/projects/domain/repositories/i-project-repository';
import type { IConfigRepository } from '../src/modules/config/domain/repositories/i-config-repository';
import type { IStatsRepository } from '../src/modules/stats/domain/repositories/i-stats-repository';
import { Project } from '../src/modules/projects/domain/entities/project';
import { Config } from '../src/modules/config/domain/entities/config';
import { Stats } from '../src/modules/stats/domain/entities/stats';
import {
  CounterIncrement,
  StatsEventKey,
} from '../src/modules/stats/domain/value-objects';
import { AuthGuard } from '../src/modules/auth/presentation/guards/auth.guard';
import { RolesGuard } from '../src/modules/auth/presentation/guards/roles.guard';
import { EnvironmentService } from '../src/shared/config';

class InMemoryUserRepository implements IUserRepository {
  private readonly users = new Map<string, User>();

  constructor(users: User[]) {
    for (const user of users) {
      this.users.set(user.email, user);
      this.users.set(user.id, user);
    }
  }

  findById(id: string): Promise<User | null> {
    return Promise.resolve(this.users.get(id) ?? null);
  }

  findByEmail(email: string): Promise<User | null> {
    return Promise.resolve(this.users.get(email) ?? null);
  }

  create(user: User): Promise<User> {
    this.users.set(user.email, user);
    this.users.set(user.id, user);
    return Promise.resolve(user);
  }
}

class InMemoryPasswordHasher implements IPasswordHasher {
  hash(password: string): Promise<string> {
    return Promise.resolve(`hash:${password}`);
  }

  compare(password: string, hash: string): Promise<boolean> {
    return Promise.resolve(hash === `hash:${password}`);
  }
}

class InMemoryTokenService implements ITokenService {
  private readonly tokens = new Map<string, AuthTokenPayload>();
  private readonly visitorToken = 'visitor-token';

  constructor(visitor: User) {
    this.tokens.set(this.visitorToken, {
      sub: visitor.id,
      email: visitor.email,
      role: visitor.role,
      iat: 1,
      exp: 9999999999,
    });
  }

  sign(payload: Omit<AuthTokenPayload, 'iat' | 'exp'>): string {
    const token = `token-${payload.sub}`;
    this.tokens.set(token, {
      ...payload,
      iat: 1,
      exp: 9999999999,
    });

    return token;
  }

  verify(token: string): AuthTokenPayload {
    const payload = this.tokens.get(token);

    if (!payload) {
      throw new UnauthorizedException('Invalid token');
    }

    return payload;
  }

  getAdminToken(adminId: string) {
    return `token-${adminId}`;
  }

  getVisitorToken() {
    return this.visitorToken;
  }
}

class InMemoryProjectRepository implements IProjectRepository {
  private readonly projects = new Map<string, Project>();

  constructor(initialProjects: Project[]) {
    for (const project of initialProjects) {
      this.projects.set(project.id, project);
    }
  }

  findAll(): Promise<Project[]> {
    return Promise.resolve([...this.projects.values()]);
  }

  findById(id: string): Promise<Project | null> {
    return Promise.resolve(this.projects.get(id) ?? null);
  }

  findBySlug(slug: string): Promise<Project | null> {
    const projects = [...this.projects.values()];
    return Promise.resolve(projects.find((p) => p.slug === slug) ?? null);
  }

  create(project: Project): Promise<Project> {
    this.projects.set(project.id, project);
    return Promise.resolve(project);
  }

  update(project: Project): Promise<Project> {
    this.projects.set(project.id, project);
    return Promise.resolve(project);
  }

  delete(id: string): Promise<void> {
    this.projects.delete(id);
    return Promise.resolve();
  }
}

class InMemoryConfigRepository implements IConfigRepository {
  private config = new Config(
    'config-1',
    'Portfolio',
    'Initial description',
    { pt: ['Bio'] },
    {
      pt: {
        ctaTitle: 'CTA',
        ctaDescription: 'CTA description',
        ctaLabel: 'Contact',
        cards: [],
      },
    },
    { pt: { cards: [], trustPoints: [] } },
    new Date('2026-06-28T00:00:00.000Z'),
  );

  find(): Promise<Config> {
    return Promise.resolve(this.config);
  }

  update(config: Config): Promise<Config> {
    this.config = config;
    return Promise.resolve(this.config);
  }
}

class InMemoryStatsRepository implements IStatsRepository {
  private stats = new Stats(
    'stats-1',
    42,
    new Date('2026-06-28T00:00:00.000Z'),
    {
      'page:home': 4,
      'project:view:project-1': 3,
      'cta:contact': 2,
    },
  );

  find(): Promise<Stats> {
    return Promise.resolve(this.stats);
  }

  save(stats: Stats): Promise<Stats> {
    this.stats = stats;
    return Promise.resolve(this.stats);
  }

  incrementVisitors(): Promise<void> {
    this.stats.registerVisit();
    return Promise.resolve();
  }

  incrementEvent(
    key: StatsEventKey,
    increment: CounterIncrement,
  ): Promise<void> {
    this.stats.trackEvent(key, increment);
    return Promise.resolve();
  }
}

describe('Auth and permissions e2e', () => {
  let app: INestApplication<App>;
  let tokenService: InMemoryTokenService;

  const adminUser = new User(
    'admin-1',
    'admin@portfolio.local',
    'hash:secret123',
    UserRole.administrador,
    new Date('2026-06-28T00:00:00.000Z'),
    new Date('2026-06-28T00:00:00.000Z'),
  );
  const visitorUser = new User(
    'visitor-1',
    'visitor@portfolio.local',
    'hash:visitor',
    UserRole.visitante,
    new Date('2026-06-28T00:00:00.000Z'),
    new Date('2026-06-28T00:00:00.000Z'),
  );
  const initialProject = new Project(
    'project-1',
    'Existing project',
    'A published project used in e2e tests.',
    ['NestJS', 'Prisma'],
    'https://github.com/example/project',
    'https://example.com',
    new Date('2026-06-28T00:00:00.000Z'),
  );
  type LoginResponseBody = {
    user: {
      id: string;
      email: string;
      role: UserRole;
    };
  };

  beforeEach(async () => {
    tokenService = new InMemoryTokenService(visitorUser);

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [
        AuthController,
        ProjectsController,
        ConfigController,
        StatsController,
      ],
      providers: [
        {
          provide: Login,
          useFactory: (
            users: IUserRepository,
            hasher: IPasswordHasher,
            tokens: ITokenService,
          ) => new Login(users, hasher, tokens),
          inject: [USER_REPOSITORY, PASSWORD_HASHER, TOKEN_SERVICE],
        },
        {
          provide: CreateUser,
          useFactory: (
            users: IUserRepository,
            hasher: IPasswordHasher,
            ids: IIdGenerator,
          ) => new CreateUser(users, hasher, ids),
          inject: [USER_REPOSITORY, PASSWORD_HASHER, ID_GENERATOR],
        },
        {
          provide: CreateProject,
          useFactory: (repo: IProjectRepository, ids: IIdGenerator) =>
            new CreateProject(repo, ids),
          inject: [PROJECT_REPOSITORY, ID_GENERATOR],
        },
        {
          provide: ListProjects,
          useFactory: (repo: IProjectRepository) => new ListProjects(repo),
          inject: [PROJECT_REPOSITORY],
        },
        {
          provide: FindProjectBySlug,
          useFactory: (repo: IProjectRepository) => new FindProjectBySlug(repo),
          inject: [PROJECT_REPOSITORY],
        },
        {
          provide: FindProject,
          useFactory: (repo: IProjectRepository) => new FindProject(repo),
          inject: [PROJECT_REPOSITORY],
        },
        {
          provide: UpdateProject,
          useFactory: (repo: IProjectRepository) => new UpdateProject(repo),
          inject: [PROJECT_REPOSITORY],
        },
        {
          provide: DeleteProject,
          useFactory: (repo: IProjectRepository) => new DeleteProject(repo),
          inject: [PROJECT_REPOSITORY],
        },
        {
          provide: GetConfig,
          useFactory: (repo: IConfigRepository) => new GetConfig(repo),
          inject: [CONFIG_REPOSITORY],
        },
        {
          provide: UpdateConfig,
          useFactory: (repo: IConfigRepository) => new UpdateConfig(repo),
          inject: [CONFIG_REPOSITORY],
        },
        {
          provide: ID_GENERATOR,
          useValue: { generate: () => randomUUID() } satisfies IIdGenerator,
        },
        {
          provide: GetStats,
          useFactory: (
            repo: IStatsRepository,
            counter: IPublishedProjectsCounter,
          ) => new GetStats(repo, counter),
          inject: [STATS_REPOSITORY, PUBLISHED_PROJECTS_COUNTER],
        },
        {
          provide: UpdateStats,
          useFactory: (
            repo: IStatsRepository,
            counter: IPublishedProjectsCounter,
          ) => new UpdateStats(repo, counter),
          inject: [STATS_REPOSITORY, PUBLISHED_PROJECTS_COUNTER],
        },
        {
          provide: TrackStatsEvent,
          useFactory: (repo: IStatsRepository) => new TrackStatsEvent(repo),
          inject: [STATS_REPOSITORY],
        },
        {
          provide: RegisterVisit,
          useFactory: (repo: IStatsRepository) => new RegisterVisit(repo),
          inject: [STATS_REPOSITORY],
        },
        {
          provide: PUBLISHED_PROJECTS_COUNTER,
          useValue: {
            count: () => Promise.resolve(1),
          } satisfies IPublishedProjectsCounter,
        },
        {
          provide: USER_REPOSITORY,
          useValue: new InMemoryUserRepository([adminUser, visitorUser]),
        },
        { provide: PASSWORD_HASHER, useValue: new InMemoryPasswordHasher() },
        { provide: TOKEN_SERVICE, useValue: tokenService },
        {
          provide: EnvironmentService,
          useValue: {
            authCookieSecure: false,
            authJwtExpiresInSeconds: 86400,
          },
        },
        {
          provide: PROJECT_REPOSITORY,
          useValue: new InMemoryProjectRepository([initialProject]),
        },
        {
          provide: CONFIG_REPOSITORY,
          useValue: new InMemoryConfigRepository(),
        },
        {
          provide: STATS_REPOSITORY,
          useValue: new InMemoryStatsRepository(),
        },
        { provide: Reflector, useClass: Reflector },
        AuthGuard,
        RolesGuard,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalFilters(new GlobalExceptionFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('keeps public routes open', async () => {
    await request(app.getHttpServer()).get('/projects').expect(200);
    await request(app.getHttpServer()).get('/config').expect(200);
    const stats = await request(app.getHttpServer()).get('/stats').expect(200);
    expect(stats.body).toMatchObject({ projectsCount: 1, visitors: 42 });
    await request(app.getHttpServer()).post('/stats/visits').expect(204);
    await request(app.getHttpServer())
      .post('/stats/events')
      .send({ key: 'cta:contact' })
      .expect(204);
    const updated = await request(app.getHttpServer())
      .get('/stats')
      .expect(200);
    expect(updated.body).toMatchObject({ visitors: 43 });
    expect(
      (updated.body as { events: Record<string, number> }).events[
        'cta:contact'
      ],
    ).toBe(3);
  });

  it('serves a project by its public slug and 404s unknown slugs', async () => {
    const server = app.getHttpServer();
    const list = await request(server).get('/projects').expect(200);
    const [project] = list.body as { id: string; slug: string }[];

    const found = await request(server)
      .get(`/projects/slug/${project.slug}`)
      .expect(200);
    expect(found.body).toMatchObject({ id: project.id, slug: project.slug });

    await request(server).get('/projects/slug/nao-existe').expect(404);
  });

  it('authenticates and resolves the current user', async () => {
    const agent = request.agent(app.getHttpServer());
    const loginResponse = await agent
      .post('/auth/login')
      .send({ email: adminUser.email, password: 'secret123' })
      .expect(201);
    const loginBody = loginResponse.body as LoginResponseBody;

    expect(loginBody).toMatchObject({
      user: {
        id: adminUser.id,
        email: adminUser.email,
        role: UserRole.administrador,
      },
    });
    expect(loginResponse.headers['set-cookie']).toBeDefined();

    await agent
      .get('/auth/me')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          sub: adminUser.id,
          email: adminUser.email,
          role: UserRole.administrador,
        });
      });
  });

  it('rejects protected routes without a valid token', async () => {
    await request(app.getHttpServer()).post('/projects').send({}).expect(401);
  });

  it('allows the administrator to write content', async () => {
    const agent = request.agent(app.getHttpServer());
    await agent
      .post('/auth/login')
      .send({ email: adminUser.email, password: 'secret123' })
      .expect(201);

    await agent
      .post('/projects')
      .send({
        title: 'New project',
        description: 'This project was created by the admin e2e test.',
        techStack: ['NestJS', 'Next.js'],
      })
      .expect(201)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          title: 'New project',
          description: 'This project was created by the admin e2e test.',
        });
      });
  });

  it('allows only an administrator to create users', async () => {
    const adminAgent = request.agent(app.getHttpServer());
    await adminAgent
      .post('/auth/login')
      .send({ email: adminUser.email, password: 'secret123' })
      .expect(201);

    await adminAgent
      .post('/auth/users')
      .send({ email: 'new-admin@portfolio.local', password: 'secret123' })
      .expect(201)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          email: 'new-admin@portfolio.local',
          role: UserRole.administrador,
        });
        expect(
          (body as { passwordHash?: string }).passwordHash,
        ).toBeUndefined();
      });

    await request(app.getHttpServer())
      .post('/auth/users')
      .set('Cookie', [`portfolio-auth-token=${tokenService.getVisitorToken()}`])
      .send({ email: 'blocked@portfolio.local', password: 'secret123' })
      .expect(403);
  });

  it('forbids non-admin tokens on administrative routes', async () => {
    const visitorToken = tokenService.getVisitorToken();

    await request(app.getHttpServer())
      .put('/config')
      .set('Cookie', [`portfolio-auth-token=${visitorToken}`])
      .send({
        siteName: 'Blocked',
      })
      .expect(403);
  });
});
