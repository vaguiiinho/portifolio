import Image from "next/image"
import { ArrowRight, ExternalLink, Github } from "lucide-react"
import { AppLink } from "@/components/ui/app-link"
import { Button } from "@/components/ui/button"
import { FadeIn } from "@/components/ui/fade-in"
import { Badge } from "./badge"
import { getProjectsContent } from "@/lib/content/localized"
import type { Locale } from "@/lib/locale"
import { resolveMediaUrl } from "@/lib/api"
import { projectPath } from "@/lib/routes"

export interface Project {
  id: string
  slug: string
  title: string
  description: string
  imageUrl?: string
  techStack: string[]
  liveUrl?: string
  githubUrl?: string
  videoUrl?: string
  problemTitle?: string
  problemDescription?: string
  solutionTitle?: string
  solutionDescription?: string
  resultTitle?: string
  resultDescription?: string
  captions?: { pt?: string; en?: string }
  localizedContent?: { pt: { title: string; description: string; problemTitle?: string; problemDescription?: string; solutionTitle?: string; solutionDescription?: string; resultTitle?: string; resultDescription?: string }; en: { title: string; description: string; problemTitle?: string; problemDescription?: string; solutionTitle?: string; solutionDescription?: string; resultTitle?: string; resultDescription?: string } }
  featured?: boolean
}

interface ProjectCardProps {
  project: Project
  index: number
  locale: Locale
}

export function ProjectCard({ project, index, locale }: ProjectCardProps) {
  const projectContent = getProjectsContent(locale)
  const initial = project.title?.charAt(0) || "P"
  const imageUrl = resolveMediaUrl(project.imageUrl)
  const fallbackDescriptions =
    locale === "en"
      ? {
          problem: "Problem",
          solution: "Solution",
          result: "Result",
          emptyDescription: "Description not provided.",
        }
      : {
          problem: "Problema",
          solution: "Solução",
          result: "Resultado",
          emptyDescription: "Descrição não informada.",
        }

  return (
    <FadeIn delay={index * 0.1}>
      {/* O link do título cobre o card inteiro; os botões ficam acima dele (z-10). */}
      <article className="group relative overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 focus-within:border-accent/50 hover:border-accent/50 hover:shadow-lg hover:shadow-accent/5 motion-safe:hover:-translate-y-1">
        <div className="relative aspect-video overflow-hidden bg-secondary">
          {imageUrl ? (
            <Image src={imageUrl} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" unoptimized className="object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-secondary to-muted">
              <div aria-hidden className="text-6xl font-bold text-muted-foreground/20">{initial}</div>
            </div>
          )}
        </div>

        <div className="space-y-4 p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold transition-colors group-hover:text-accent">
                <AppLink
                  href={projectPath(project.slug)}
                  className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring"
                >
                  {project.title}
                </AppLink>
              </h2>
              {project.featured && (
                <span className="inline-flex items-center rounded-full border border-border bg-secondary/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {locale === "en" ? "Featured" : "Destaque"}
                </span>
              )}
            </div>
            <p className="mt-2 line-clamp-2 text-sm text-muted-foreground text-pretty">{project.description}</p>
          </div>

          {/* Tech Stack */}
          <div className="flex flex-wrap gap-2">
            {project.techStack.map((tech) => (
              <Badge key={tech} variant="glow">
                {tech}
              </Badge>
            ))}
          </div>

          <div className="grid gap-3 border-t border-border pt-4 text-xs text-muted-foreground sm:grid-cols-3">
            <div className="space-y-1">
              <p className="font-medium text-foreground">
                {project.problemTitle || fallbackDescriptions.problem}
              </p>
              <p className="line-clamp-2 text-pretty">
                {project.problemDescription || fallbackDescriptions.emptyDescription}
              </p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-foreground">
                {project.solutionTitle || fallbackDescriptions.solution}
              </p>
              <p className="line-clamp-2 text-pretty">
                {project.solutionDescription || fallbackDescriptions.emptyDescription}
              </p>
            </div>
            <div className="space-y-1">
              <p className="font-medium text-foreground">
                {project.resultTitle || fallbackDescriptions.result}
              </p>
              <p className="line-clamp-2 text-pretty">
                {project.resultDescription || fallbackDescriptions.emptyDescription}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span aria-hidden className="mr-auto inline-flex items-center gap-1.5 text-sm font-medium text-accent">
              {locale === "en" ? "View case" : "Ver case"}
              <ArrowRight className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-1" />
            </span>
            {project.liveUrl && (
              <Button as="a" href={project.liveUrl} target="_blank" rel="noopener noreferrer" variant="outline" size="sm" className="relative z-10 rounded-full" metricKey={`project:live:${project.id}`} aria-label={`${projectContent.modal.viewLiveDemoText}: ${project.title}`}>
                <ExternalLink className="h-4 w-4" />
                {projectContent.modal.viewLiveDemoText}
              </Button>
            )}
            {project.githubUrl && (
              <Button as="a" href={project.githubUrl} target="_blank" rel="noopener noreferrer" variant="outline" size="sm" className="relative z-10 rounded-full" metricKey={`project:source:${project.id}`} aria-label={`${projectContent.modal.viewSourceCodeText}: ${project.title}`}>
                <Github className="h-4 w-4" />
                {projectContent.modal.viewSourceCodeText}
              </Button>
            )}
          </div>
        </div>
      </article>
    </FadeIn>
  )
}
