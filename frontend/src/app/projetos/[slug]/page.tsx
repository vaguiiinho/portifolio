import { cache } from "react"
import type { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, Github } from "lucide-react"
import { AppLink } from "@/components/ui/app-link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/portfolio/badge"
import { Container } from "@/components/portfolio/container"
import { MetricBeacon } from "@/components/portfolio/metric-beacon"
import { PortfolioRouteShell } from "@/components/portfolio/portfolio-route-shell"
import { ProjectVideo } from "@/components/portfolio/project-video"
import { RouteIntro } from "@/components/portfolio/route-intro"
import { ApiError, fetchProjectBySlug, resolveMediaUrl } from "@/lib/api"
import { getProjectsContent } from "@/lib/content/localized"
import { getLocale } from "@/lib/locale-server"
import { createRouteMetadata } from "@/lib/metadata"
import { mapApiProjectToPortfolioProject } from "@/lib/project-mapper"
import { portfolioRoutes, projectPath } from "@/lib/routes"
import { fetchSiteConfig } from "@/lib/site-config"
import { hasServicesContent } from "@/lib/site-content"

interface ProjectPageProps {
  params: Promise<{ slug: string }>
}

// Compartilhada entre generateMetadata e a página: uma só chamada à API por requisição.
const getProject = cache(async (slug: string) => {
  const locale = await getLocale()

  try {
    return mapApiProjectToPortfolioProject(await fetchProjectBySlug(slug), locale)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }
})

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params
  const [project, config, locale] = await Promise.all([getProject(slug), fetchSiteConfig(), getLocale()])
  const path = projectPath(project.slug)
  const metadata = createRouteMetadata({
    siteName: config.siteName,
    title: project.title,
    description: project.description,
    path,
  })
  const images = [resolveMediaUrl(project.imageUrl) ?? "/opengraph-image"]

  return {
    ...metadata,
    openGraph: {
      type: "article",
      locale: locale === "en" ? "en_US" : "pt_BR",
      url: path,
      siteName: config.siteName,
      title: project.title,
      description: project.description,
      images,
    },
    twitter: { card: "summary_large_image", title: project.title, description: project.description, images },
  }
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params
  const [project, config, locale] = await Promise.all([getProject(slug), fetchSiteConfig(), getLocale()])
  const isEnglish = locale === "en"
  const { modal } = getProjectsContent(locale)
  const imageUrl = resolveMediaUrl(project.imageUrl)
  const sections = [
    { title: project.problemTitle || modal.sections[0].title, description: project.problemDescription },
    { title: project.solutionTitle || modal.sections[1].title, description: project.solutionDescription },
    { title: project.resultTitle || modal.sections[2].title, description: project.resultDescription },
  ].filter((section) => section.description)

  return (
    <PortfolioRouteShell
      siteName={config.siteName}
      locale={locale}
      showServices={hasServicesContent(config.servicesContent, locale)}
      contactContent={config.contactContent}
    >
      <MetricBeacon eventKey={`project:view:${project.id}`} />
      <RouteIntro
        eyebrow={
          <AppLink href={portfolioRoutes.projects} className="inline-flex items-center gap-2 rounded-full text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            {isEnglish ? "All projects" : "Todos os projetos"}
          </AppLink>
        }
        title={project.title}
        subtitle={project.description}
        actions={
          (project.liveUrl || project.githubUrl) && (
            <div className="flex flex-wrap gap-3">
              {project.liveUrl && (
                <Button as="a" href={project.liveUrl} target="_blank" rel="noopener noreferrer" size="lg" className="rounded-full" metricKey={`project:live:${project.id}`}>
                  <ExternalLink className="h-4 w-4" />
                  {modal.viewLiveDemoText}
                </Button>
              )}
              {project.githubUrl && (
                <Button as="a" href={project.githubUrl} target="_blank" rel="noopener noreferrer" variant="outline" size="lg" className="rounded-full" metricKey={`project:source:${project.id}`}>
                  <Github className="h-4 w-4" />
                  {modal.viewSourceCodeText}
                </Button>
              )}
            </div>
          )
        }
      />

      <Container className="space-y-16 pb-24 sm:pb-32">
        {imageUrl && (
          <div className="relative aspect-video overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-accent/20 to-secondary shadow-2xl shadow-accent/10">
            <Image
              src={imageUrl}
              alt={isEnglish ? `${project.title} cover` : `Capa do projeto ${project.title}`}
              fill
              sizes="(min-width: 1152px) 1088px, 100vw"
              unoptimized
              loading="eager"
              fetchPriority="high"
              className="object-cover"
            />
          </div>
        )}

        {sections.length > 0 && (
          <div className="grid gap-6 md:grid-cols-3">
            {sections.map((section) => (
              <section key={section.title} className="rounded-3xl border border-border bg-gradient-to-b from-accent/10 to-card p-6">
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-accent" />
                  {section.title}
                </h2>
                <p className="mt-3 leading-relaxed text-muted-foreground text-pretty">{section.description}</p>
              </section>
            ))}
          </div>
        )}

        {project.videoUrl && (
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold">{isEnglish ? "Presentation video" : "Vídeo de apresentação"}</h2>
            <ProjectVideo project={project} locale={locale} />
          </section>
        )}

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold">{modal.technologiesTitle}</h2>
          <ul className="flex flex-wrap gap-2">
            {project.techStack.map((tech) => (
              <li key={tech}>
                <Badge variant="glow" className="px-3 py-1.5 text-sm">{tech}</Badge>
              </li>
            ))}
          </ul>
        </section>

        <Button as="a" href={portfolioRoutes.contact} size="lg" className="rounded-full" metricKey="cta:project-contact">
          {getProjectsContent(locale).ctaLabel}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </Container>
    </PortfolioRouteShell>
  )
}
