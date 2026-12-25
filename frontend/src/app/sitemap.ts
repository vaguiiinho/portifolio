import type { MetadataRoute } from "next"
import { fetchProjects } from "@/lib/api"
import { portfolioRoutes, projectPath } from "@/lib/routes"
import { fetchSiteConfig, siteDefaults } from "@/lib/site-config"
import { hasServicesContent } from "@/lib/site-content"

// Depende da configuração salva na API, indisponível durante o build.
export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Com a API fora do ar, o sitemap ainda lista as páginas fixas.
  const [config, cases] = await Promise.all([fetchSiteConfig(), fetchProjects().catch(() => [])])
  const { home, projects, services, about, contact, resume } = portfolioRoutes
  // /servicos responde 404 enquanto não houver conteúdo cadastrado.
  const showServices = hasServicesContent(config.servicesContent, "pt")

  const casePaths = cases.map(({ slug }) => projectPath(slug))

  return [home, projects, ...casePaths, ...(showServices ? [services] : []), about, contact, resume].map((path) => ({
    url: `${siteDefaults.url}${path}`,
  }))
}
