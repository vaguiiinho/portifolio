import { siteDefaults } from "./site-config"

interface RouteMetadataInput {
  siteName?: string
  title: string
  description: string
  path: string
  /** Fora dos buscadores (login e admin). */
  noIndex?: boolean
}

export function createRouteMetadata({ siteName, title, description, path, noIndex }: RouteMetadataInput) {
  const resolvedSiteName = siteName || siteDefaults.siteName

  return {
    title: `${resolvedSiteName} | ${title}`,
    description,
    alternates: {
      canonical: `${siteDefaults.url}${path}`,
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  }
}
