import type { IProjectRepository } from '../domain/repositories/i-project-repository';
import { NotFoundError } from '../../../shared/domain/errors';
import { ProjectResult, toProjectResult } from './project-result';

export type FindProjectBySlugInput = { slug: string };
export type FindProjectBySlugOutput = ProjectResult;

export class FindProjectBySlug {
  constructor(private readonly projectRepository: IProjectRepository) {}

  async execute({
    slug,
  }: FindProjectBySlugInput): Promise<FindProjectBySlugOutput> {
    const project = await this.projectRepository.findBySlug(slug);
    if (!project) {
      throw new NotFoundError('Project not found');
    }

    return toProjectResult(project);
  }
}
