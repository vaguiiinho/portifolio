import { Injectable, Inject } from '@nestjs/common';
import { Project } from '../domain/entities/project';
import type { ProjectCaptions, ProjectLocalizedContent } from '../domain/entities/project';
import type { IProjectRepository } from '../domain/repositories/i-project-repository';
import type { IIdGenerator } from '../../../shared/domain/services/i-id-generator';
import { ID_GENERATOR, PROJECT_REPOSITORY } from '../../../shared/domain/tokens';
import { ProjectResult, toProjectResult } from './project-result';

export interface CreateProjectInput {
  title: string;
  description: string;
  techStack: string[];
  githubUrl?: string;
  liveUrl?: string;
  videoUrl?: string;
  imageUrl?: string;
  problemTitle?: string;
  problemDescription?: string;
  solutionTitle?: string;
  solutionDescription?: string;
  resultTitle?: string;
  resultDescription?: string;
  localizedContent?: ProjectLocalizedContent;
  captions?: ProjectCaptions;
  featured?: boolean;
}

@Injectable()
export class CreateProject {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: IProjectRepository,
    @Inject(ID_GENERATOR) private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(input: CreateProjectInput): Promise<ProjectResult> {
    const id = this.idGenerator.generate();
    const createdAt = new Date();

    const project = new Project(
      id,
      input.title,
      input.description,
      input.techStack,
      input.githubUrl || '',
      input.liveUrl || '',
      createdAt,
      input.featured ?? false,
      input.videoUrl,
      input.problemTitle,
      input.problemDescription,
      input.solutionTitle,
      input.solutionDescription,
      input.resultTitle,
      input.resultDescription,
      input.localizedContent,
      input.captions,
      input.imageUrl,
    );

    return toProjectResult(await this.projectRepository.create(project));
  }
}
