import type { MetadataRoute } from "next"
import { portfolioRoutes } from "@/lib/routes"
import { fetchSiteConfig, siteDefaults } from "@/lib/site-config"
import { hasServicesContent } from "@/lib/site-content"

// Depende da configuração salva na API, indisponível durante o build.
export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const config = await fetchSiteConfig()
  const { home, projects, services, about, contact, resume } = portfolioRoutes
  // /servicos responde 404 enquanto não houver conteúdo cadastrado.
  const showServices = hasServicesContent(config.servicesContent, "pt")

  return [home, projects, ...(showServices ? [services] : []), about, contact, resume].map((path) => ({
    url: `${siteDefaults.url}${path}`,
  }))
}
