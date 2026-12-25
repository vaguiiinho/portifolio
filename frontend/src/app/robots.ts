import type { MetadataRoute } from "next"
import { siteDefaults } from "@/lib/site-config"

// /login e /admin usam `noindex`: bloqueá-los aqui impediria o buscador de ler essa instrução.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteDefaults.url}/sitemap.xml`,
  }
}
