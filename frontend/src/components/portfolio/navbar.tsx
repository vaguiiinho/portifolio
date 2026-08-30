"use client"

import { useEffect, useRef, useState } from "react"
import { motion, useMotionValueEvent, useScroll } from "framer-motion"
import { ChevronDown, Languages, LogOut, Menu, Moon, Settings2, Sun, UserRound, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { useAuth } from "@/components/auth/auth-provider"
import { AppLink } from "@/components/ui/app-link"
import { Button } from "@/components/ui/button"
import { getShellCtaContent } from "@/lib/content/localized"
import { getLocaleCookieName, type Locale } from "@/lib/locale"
import { portfolioRoutes } from "@/lib/routes"
import { cn } from "@/lib/utils"
import { Container } from "./container"
import { DesktopNav } from "./desktop-nav"
import { MobileNav } from "./mobile-nav"
import { useMobileMenu } from "./use-mobile-menu"

interface NavbarProps {
  siteName: string
  locale: Locale
  showServices?: boolean
}

export function Navbar({ siteName, locale, showServices = true }: NavbarProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const { isMobileMenuOpen, toggleMobileMenu, closeMobileMenu } = useMobileMenu()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const preferencesRef = useRef<HTMLDivElement>(null)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const { user, isAuthenticated, logout, isLoading } = useAuth()
  const router = useRouter()
  const { scrollY } = useScroll()
  const shellCtaContent = getShellCtaContent(locale)
  const isDark = resolvedTheme === "dark"
  const nextLocale = locale === "pt" ? "en" : "pt"

  useEffect(() => {
    if (!isPreferencesOpen && !isUserMenuOpen) return

    function closeOnOutsideClick(event: PointerEvent) {
      const target = event.target as Node

      if (isPreferencesOpen && !preferencesRef.current?.contains(target)) {
        setIsPreferencesOpen(false)
      }

      if (isUserMenuOpen && !userMenuRef.current?.contains(target)) {
        setIsUserMenuOpen(false)
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return
      setIsPreferencesOpen(false)
      setIsUserMenuOpen(false)
    }

    document.addEventListener("pointerdown", closeOnOutsideClick)
    document.addEventListener("keydown", closeOnEscape)
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick)
      document.removeEventListener("keydown", closeOnEscape)
    }
  }, [isPreferencesOpen, isUserMenuOpen])

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 0)
  })

  function changeLocale() {
    document.cookie = `${getLocaleCookieName()}=${nextLocale}; path=/; max-age=31536000; samesite=lax`
    setIsPreferencesOpen(false)
    router.refresh()
  }

  function handleLogout() {
    setIsUserMenuOpen(false)
    void logout()
    router.push(portfolioRoutes.home)
  }

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        isScrolled ? "border-b border-border/50 bg-background/80 shadow-sm backdrop-blur-lg" : "bg-transparent",
      )}
    >
      <Container>
        <nav className="flex h-16 items-center justify-between gap-6">
          <AppLink href="/" className="shrink-0 text-xl font-bold leading-tight tracking-tight">
            {siteName}
          </AppLink>

          <DesktopNav locale={locale} showServices={showServices} />

          <div className="flex shrink-0 items-center gap-2">
            <Button
              as="a"
              href={shellCtaContent.navbar.primaryHref}
              className="hidden whitespace-nowrap rounded-full lg:inline-flex"
              metricKey="cta:navbar-primary"
            >
              {shellCtaContent.navbar.primaryLabel}
            </Button>

            <div ref={preferencesRef} className="relative hidden lg:block">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsPreferencesOpen((isOpen) => !isOpen)
                  setIsUserMenuOpen(false)
                }}
                className="rounded-full"
                aria-expanded={isPreferencesOpen}
                aria-haspopup="menu"
                aria-label={locale === "en" ? "Open preferences" : "Abrir preferências"}
              >
                <Settings2 className="h-4 w-4" />
                {locale.toUpperCase()}
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>

              {isPreferencesOpen && (
                <div role="menu" className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-border bg-popover p-1 shadow-lg">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={changeLocale}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-secondary"
                  >
                    <span className="flex items-center gap-2"><Languages className="h-4 w-4" />{locale === "en" ? "Language" : "Idioma"}</span>
                    <span className="text-xs text-muted-foreground">{nextLocale.toUpperCase()}</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => setTheme(isDark ? "light" : "dark")}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-secondary"
                  >
                    <span className="flex items-center gap-2">
                      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                      {locale === "en" ? "Theme" : "Tema"}
                    </span>
                    <span className="text-xs text-muted-foreground">{isDark ? (locale === "en" ? "Light" : "Claro") : locale === "en" ? "Dark" : "Escuro"}</span>
                  </button>
                </div>
              )}
            </div>

            {!isLoading && isAuthenticated && (
              <div ref={userMenuRef} className="relative hidden lg:block">
                <Button
                  id="user-menu-trigger"
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={() => {
                    setIsUserMenuOpen((isOpen) => !isOpen)
                    setIsPreferencesOpen(false)
                  }}
                  className="rounded-full"
                  aria-expanded={isUserMenuOpen}
                  aria-haspopup="menu"
                  aria-label={locale === "en" ? "Open administrator menu" : "Abrir menu do administrador"}
                >
                  <UserRound className="h-4 w-4" />
                </Button>

                {isUserMenuOpen && (
                  <div role="menu" className="absolute right-0 top-full mt-2 w-60 rounded-xl border border-border bg-popover p-1 shadow-lg">
                    <div className="px-3 py-2">
                      <p className="text-xs text-muted-foreground">Administrador</p>
                      <p className="truncate text-sm font-medium">{user?.email}</p>
                    </div>
                    <div className="my-1 h-px bg-border" />
                    <AppLink href={portfolioRoutes.admin} role="menuitem" onClick={() => setIsUserMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-secondary">
                      <UserRound className="h-4 w-4" />
                      {locale === "en" ? "Admin dashboard" : "Painel administrativo"}
                    </AppLink>
                    <button type="button" role="menuitem" onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-destructive transition-colors hover:bg-destructive/10">
                      <LogOut className="h-4 w-4" />
                      {locale === "en" ? "Logout" : "Sair"}
                    </button>
                  </div>
                )}
              </div>
            )}

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0 rounded-full lg:hidden"
              onClick={toggleMobileMenu}
              aria-label={locale === "en" ? "Toggle navigation menu" : "Abrir ou fechar menu"}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-nav-menu"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </nav>
      </Container>

      <MobileNav isOpen={isMobileMenuOpen} onClose={closeMobileMenu} locale={locale} showServices={showServices} />
    </motion.header>
  )
}
