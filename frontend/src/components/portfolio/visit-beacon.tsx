"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { registerVisit } from "@/lib/analytics"
import { portfolioRoutes } from "@/lib/routes"

const untrackedRoutes: readonly string[] = [portfolioRoutes.admin, portfolioRoutes.login]

export function VisitBeacon() {
  const pathname = usePathname()

  useEffect(() => {
    if (untrackedRoutes.some((route) => pathname.startsWith(route))) return
    registerVisit()
  }, [pathname])

  return null
}
