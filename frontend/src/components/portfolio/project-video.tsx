import { resolveMediaUrl } from "@/lib/api"
import type { Locale } from "@/lib/locale"
import type { Project } from "./project-card"

interface ProjectVideoProps {
  project: Pick<Project, "title" | "videoUrl" | "captions">
  locale: Locale
}

export function ProjectVideo({ project, locale }: ProjectVideoProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-black">
      <video
        controls
        preload="metadata"
        className="aspect-video w-full"
        src={resolveMediaUrl(project.videoUrl)}
        aria-label={locale === "en" ? `${project.title} presentation video` : `Vídeo de apresentação de ${project.title}`}
      >
        {project.captions?.pt && <track kind="subtitles" srcLang="pt-BR" label="Português" src={resolveMediaUrl(project.captions.pt)} default={locale === "pt"} />}
        {project.captions?.en && <track kind="subtitles" srcLang="en-US" label="English" src={resolveMediaUrl(project.captions.en)} default={locale === "en"} />}
      </video>
    </div>
  )
}
