import type { IProjectRepository } from '../domain/repositories/i-project-repository';
import { ProjectResult, toProjectResult } from './project-result';

export type ListProjectsOutput = ProjectResult[];

export class ListProjects {
  constructor(private readonly projectRepository: IProjectRepository) {}

  async execute(): Promise<ListProjectsOutput> {
    return (await this.projectRepository.findAll()).map(toProjectResult);
  }
}
