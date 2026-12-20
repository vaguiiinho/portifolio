import { NotFoundError } from '../../../shared/domain/errors';
import type { IProjectRepository } from '../domain/repositories/i-project-repository';

export type DeleteProjectInput = { id: string };
export type DeleteProjectOutput = void;

export class DeleteProject {
  constructor(private readonly projectRepository: IProjectRepository) {}

  async execute({ id }: DeleteProjectInput): Promise<DeleteProjectOutput> {
    const existingProject = await this.projectRepository.findById(id);
    if (!existingProject) {
      throw new NotFoundError('Project not found');
    }

    return this.projectRepository.delete(id);
  }
}
