import { Module } from '@nestjs/common';
import { ProjectsController } from './presentation/projects.controller';
import { CreateProject } from './application/create-project';
import { ListProjects } from './application/list-projects';
import { UpdateProject } from './application/update-project';
import { DeleteProject } from './application/delete-project';
import { FindProject } from './application/find-project';
import { FindProjectBySlug } from './application/find-project-by-slug';
import { ProjectPrismaRepository } from './infrastructure/repositories/project-prisma-repository';
import { AuthModule } from '../auth/auth.module';
import { IdentifiersModule } from '../../shared/infrastructure';
import { ID_GENERATOR, PROJECT_REPOSITORY } from '../../shared/domain/tokens';
import type { IProjectRepository } from './domain/repositories/i-project-repository';
import type { IIdGenerator } from '../../shared/domain/services/i-id-generator';

@Module({
  imports: [AuthModule, IdentifiersModule],
  controllers: [ProjectsController],
  providers: [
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
      provide: FindProject,
      useFactory: (repo: IProjectRepository) => new FindProject(repo),
      inject: [PROJECT_REPOSITORY],
    },
    {
      provide: FindProjectBySlug,
      useFactory: (repo: IProjectRepository) => new FindProjectBySlug(repo),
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
      provide: PROJECT_REPOSITORY,
      useClass: ProjectPrismaRepository,
    },
  ],
})
export class ProjectsModule {}
