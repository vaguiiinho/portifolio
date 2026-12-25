import { Project } from '../domain/entities/project';
import { ProjectSlug } from '../domain/value-objects';
import type {
  ProjectCaptions,
  ProjectLocalizedContent,
} from '../domain/entities/project';
import type { IProjectRepository } from '../domain/repositories/i-project-repository';
import type { IIdGenerator } from '../../../shared/domain/services/i-id-generator';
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

export type CreateProjectOutput = ProjectResult;

export class CreateProject {
  constructor(
    private readonly projectRepository: IProjectRepository,
    private readonly idGenerator: IIdGenerator,
  ) {}

  async execute(input: CreateProjectInput): Promise<CreateProjectOutput> {
    const id = this.idGenerator.generate();
    const createdAt = new Date();
    const slug = await this.availableSlug(input.title);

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
      slug.value,
    );

    return toProjectResult(await this.projectRepository.create(project));
  }

  private async availableSlug(title: string): Promise<ProjectSlug> {
    const base = ProjectSlug.fromTitle(title);
    let slug = base;
    for (
      let suffix = 2;
      await this.projectRepository.findBySlug(slug.value);
      suffix++
    ) {
      slug = base.withSuffix(suffix);
    }
    return slug;
  }
}
