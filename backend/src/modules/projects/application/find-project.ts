import type { IProjectRepository } from '../domain/repositories/i-project-repository';
import { NotFoundError } from '../../../shared/domain/errors';
import { ProjectResult, toProjectResult } from './project-result';

export type FindProjectInput = { id: string };
export type FindProjectOutput = ProjectResult;

export class FindProject {
  constructor(private readonly projectRepository: IProjectRepository) {}

  async execute({ id }: FindProjectInput): Promise<FindProjectOutput> {
    const project = await this.projectRepository.findById(id);
    if (!project) {
      throw new NotFoundError(`Project with ID ${id} not found`);
    }

    return toProjectResult(project);
  }
}
