import {
  Project,
  type ProjectCaptions,
  type ProjectLocalizedContent,
} from '../domain/entities/project';

export interface ProjectResult {
  id: string;
  slug: string;
  title: string;
  description: string;
  techStack: string[];
  githubUrl: string;
  liveUrl: string;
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
  featured: boolean;
  createdAt: Date;
}

export function toProjectResult(project: Project): ProjectResult {
  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    description: project.description,
    techStack: project.techStack,
    githubUrl: project.githubUrl,
    liveUrl: project.liveUrl,
    videoUrl: project.videoUrl,
    imageUrl: project.imageUrl,
    problemTitle: project.problemTitle,
    problemDescription: project.problemDescription,
    solutionTitle: project.solutionTitle,
    solutionDescription: project.solutionDescription,
    resultTitle: project.resultTitle,
    resultDescription: project.resultDescription,
    localizedContent: project.localizedContent,
    captions: project.captions,
    featured: project.featured,
    createdAt: project.createdAt,
  };
}
