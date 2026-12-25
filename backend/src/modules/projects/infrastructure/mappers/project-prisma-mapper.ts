import {
  Prisma,
  Project as PrismaProject,
} from '../../../../generated/prisma/client';
import {
  Project,
  type ProjectCaptions,
  type ProjectLocalizedContent,
} from '../../domain/entities/project';

export class ProjectPrismaMapper {
  static toDomain(project: PrismaProject): Project {
    return new Project(
      project.id,
      project.title,
      project.description,
      project.techStack,
      project.githubUrl ?? '',
      project.liveUrl ?? '',
      project.createdAt,
      project.featured,
      project.videoUrl ?? undefined,
      project.problemTitle ?? undefined,
      project.problemDescription ?? undefined,
      project.solutionTitle ?? undefined,
      project.solutionDescription ?? undefined,
      project.resultTitle ?? undefined,
      project.resultDescription ?? undefined,
      (
        project as PrismaProject & {
          localizedContent?: ProjectLocalizedContent;
        }
      ).localizedContent,
      (project as PrismaProject & { captions?: ProjectCaptions }).captions,
      project.imageUrl ?? undefined,
      project.slug,
    );
  }

  static toPersistence(project: Project) {
    return {
      id: project.id,
      slug: project.slug,
      title: project.title,
      description: project.description,
      techStack: project.techStack,
      githubUrl: project.githubUrl || null,
      liveUrl: project.liveUrl || null,
      videoUrl: project.videoUrl || null,
      imageUrl: project.imageUrl || null,
      problemTitle: project.problemTitle || null,
      problemDescription: project.problemDescription || null,
      solutionTitle: project.solutionTitle || null,
      solutionDescription: project.solutionDescription || null,
      resultTitle: project.resultTitle || null,
      resultDescription: project.resultDescription || null,
      localizedContent: project.localizedContent
        ? (project.localizedContent as unknown as Prisma.InputJsonValue)
        : Prisma.JsonNull,
      captions: project.captions
        ? (project.captions as unknown as Prisma.InputJsonValue)
        : Prisma.JsonNull,
      featured: project.featured,
      createdAt: project.createdAt,
    };
  }
}
