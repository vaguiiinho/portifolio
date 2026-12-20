import { NotFoundError } from '../../../shared/domain/errors';
import type { IProjectRepository } from '../domain/repositories/i-project-repository';
import { ProjectResult, toProjectResult } from './project-result';
import type {
  ProjectCaptions,
  ProjectLocalizedContent,
} from '../domain/entities/project';

export interface UpdateProjectInput {
  id: string;
  title?: string;
  description?: string;
  techStack?: string[];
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

export type UpdateProjectOutput = ProjectResult;

export class UpdateProject {
  constructor(private readonly projectRepository: IProjectRepository) {}

  async execute(input: UpdateProjectInput): Promise<UpdateProjectOutput> {
    const existingProject = await this.projectRepository.findById(input.id);
    if (!existingProject) {
      throw new NotFoundError('Project not found');
    }

    existingProject.updateDetails(input);
    return toProjectResult(
      await this.projectRepository.update(existingProject),
    );
  }
}
