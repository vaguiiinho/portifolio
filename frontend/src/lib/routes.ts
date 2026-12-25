export const portfolioRoutes = {
  home: "/",
  services: "/servicos",
  projects: "/projetos",
  admin: "/admin",
  login: "/login",
  about: "/sobre",
  contact: "/contato",
  resume: "/curriculo",
  resumePdf: "/curriculo.pdf",
} as const

export const projectPath = (slug: string) => `${portfolioRoutes.projects}/${slug}`
