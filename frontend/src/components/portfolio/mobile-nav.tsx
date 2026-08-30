"use client"

import { motion } from "framer-motion"
import { Languages, LogOut, Moon, Sun, UserRound } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { AppLink } from "@/components/ui/app-link"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/auth/auth-provider"
import { getNavLinks, getShellCtaContent } from "@/lib/content/localized"
import { getLocaleCookieName, type Locale } from "@/lib/locale"
import { portfolioRoutes } from "@/lib/routes"

interface MobileNavProps {
  isOpen: boolean
  onClose: () => void
  locale: Locale
  showServices?: boolean
}

export function MobileNav({ isOpen, onClose, locale, showServices = true }: MobileNavProps) {
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()
  const { user, isAuthenticated, logout } = useAuth()
  const navLinks = getNavLinks(locale).filter((link) => showServices || link.href !== "/servicos")
  const shellCtaContent = getShellCtaContent(locale)
  const nextLocale = locale === "pt" ? "en" : "pt"
  const isDark = resolvedTheme === "dark"

  if (!isOpen) return null

  function changeLocale() {
    document.cookie = `${getLocaleCookieName()}=${nextLocale}; path=/; max-age=31536000; samesite=lax`
    onClose()
    router.refresh()
  }

  function handleLogout() {
    onClose()
    void logout()
    router.push(portfolioRoutes.home)
  }

  return (
    <div id="mobile-nav-menu" className="fixed inset-x-0 bottom-0 top-16 z-50 lg:hidden">
      <motion.button
        type="button"
        aria-label={locale === "en" ? "Close navigation" : "Fechar navegação"}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
        className="absolute inset-0 bg-background/70 backdrop-blur-sm"
      />

      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label={locale === "en" ? "Navigation menu" : "Menu de navegação"}
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        className="absolute bottom-0 right-0 top-0 flex w-[min(22rem,calc(100vw-2rem))] flex-col overflow-y-auto border-l border-border bg-background p-6 shadow-2xl"
      >
        <nav className="space-y-1" aria-label={locale === "en" ? "Main navigation" : "Navegação principal"}>
          {navLinks.map((link) => (
            <AppLink
              key={link.name}
              href={link.href}
              onClick={onClose}
              className="block rounded-xl px-4 py-3 text-base font-medium text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground"
            >
              {link.name}
            </AppLink>
          ))}
        </nav>

        <Button
          as="a"
          href={shellCtaContent.navbar.primaryHref}
          onClick={onClose}
          className="mt-5 w-full rounded-full"
          metricKey="cta:navbar-primary"
        >
          {shellCtaContent.navbar.primaryLabel}
        </Button>

        <div className="mt-6 border-t border-border pt-6">
          <p className="mb-3 px-1 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {locale === "en" ? "Preferences" : "Preferências"}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="outline" onClick={changeLocale} className="rounded-xl">
              <Languages className="h-4 w-4" />
              {nextLocale.toUpperCase()}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="rounded-xl"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {isDark ? (locale === "en" ? "Light" : "Claro") : locale === "en" ? "Dark" : "Escuro"}
            </Button>
          </div>
        </div>

        {isAuthenticated && (
          <div className="mt-auto border-t border-border pt-6">
            <AppLink
              href={portfolioRoutes.admin}
              onClick={onClose}
              className="flex items-center gap-3 rounded-xl bg-secondary/50 px-4 py-3"
            >
              <UserRound className="h-5 w-5 shrink-0" />
              <span className="min-w-0">
                <span className="block text-xs text-muted-foreground">Admin</span>
                <span className="block truncate text-sm font-medium">{user?.email}</span>
              </span>
            </AppLink>
            <Button type="button" variant="ghost" onClick={handleLogout} className="mt-2 w-full justify-start rounded-xl text-destructive">
              <LogOut className="h-4 w-4" />
              {locale === "en" ? "Logout" : "Sair"}
            </Button>
          </div>
        )}
      </motion.aside>
    </div>
  )
}
