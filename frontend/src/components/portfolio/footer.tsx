import { Github, Linkedin, Mail } from "lucide-react"
import { Container } from "./container"
import { AppLink } from "@/components/ui/app-link"
import { getContactContent, getFooterContent } from "@/lib/content/localized"
import type { Locale } from "@/lib/locale"
import { resolveLocalizedField, type ContactContent, type SiteContentField } from "@/lib/site-content"

interface FooterProps {
  siteName: string
  locale: Locale
  contactContent?: SiteContentField<ContactContent>
}

export function Footer({ siteName, locale, contactContent }: FooterProps) {
  const footerContent = getFooterContent(locale)
  const contactFallback = getContactContent(locale)
  const contact = {
    ...contactFallback,
    ...resolveLocalizedField(contactContent, locale, contactFallback),
  }
  const contactLinks = [
    { name: "LinkedIn", href: contact.linkedin, icon: Linkedin },
    { name: "GitHub", href: contact.github, icon: Github },
    { name: contact.email, href: `mailto:${contact.email}`, icon: Mail },
  ]

  return (
    <footer className="border-t border-border py-5">
      <Container>
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="text-center text-sm text-muted-foreground lg:text-left">
            &copy; {new Date().getFullYear()} {siteName}. {footerContent.copyrightText}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 md:justify-end">
            {contactLinks.map((link) => (
              <AppLink
                key={link.name}
                href={link.href}
                target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-accent/50 hover:text-foreground"
                aria-label={link.name}
              >
                <link.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{link.name}</span>
              </AppLink>
            ))}
          </div>

        </div>
      </Container>
    </footer>
  )
}
