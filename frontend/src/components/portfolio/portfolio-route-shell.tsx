import type { ReactNode } from "react"
import { Footer } from "./footer"
import { Navbar } from "./navbar"
import { MetricBeacon } from "./metric-beacon"
import type { Locale } from "@/lib/locale"
import type { ContactContent, SiteContentField } from "@/lib/site-content"

interface PortfolioRouteShellProps {
  siteName: string
  locale: Locale
  children: ReactNode
  pageMetricKey?: string
  showServices?: boolean
  contactContent?: SiteContentField<ContactContent>
}

export function PortfolioRouteShell({ siteName, locale, children, pageMetricKey, showServices = true, contactContent }: PortfolioRouteShellProps) {
  return (
    <main className="relative">
      {pageMetricKey && <MetricBeacon eventKey={pageMetricKey} />}
      <Navbar siteName={siteName} locale={locale} showServices={showServices} />
      {children}
      <Footer siteName={siteName} locale={locale} contactContent={contactContent} />
    </main>
  )
}
