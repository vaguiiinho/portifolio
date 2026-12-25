import { AlertCircle } from "lucide-react"
import { fetchProjects } from "@/lib/api"
import type { ApiProject } from "@/lib/api"
import { mapApiProjectToPortfolioProject } from "@/lib/project-mapper"
import type { Locale } from "@/lib/locale"
import { ProjectCard } from "./project-card"

export async function ProjectsGallery({ locale }: { locale: Locale }) {
  let projects: ApiProject[]

  try {
    projects = await fetchProjects()
  } catch {
    return (
      <div role="alert" className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card py-8 text-sm text-muted-foreground">
        <AlertCircle className="h-4 w-4 text-destructive" />
        {locale === "en" ? "Failed to load the cases." : "Falha ao carregar os cases."}
      </div>
    )
  }

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card/50 py-16 text-center text-muted-foreground">
        {locale === "en" ? "No published case yet." : "Nenhum case publicado ainda."}
      </div>
    )
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project, index) => (
        <ProjectCard key={project.id} project={mapApiProjectToPortfolioProject(project, locale)} index={index} locale={locale} />
      ))}
    </div>
  )
}
