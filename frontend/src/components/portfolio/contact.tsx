import { Container } from "./container"
import { ContactInfo } from "./contact-info"
import { SectionHeader } from "./section-header"
import { getContactContent } from "@/lib/content/localized"
import type { Locale } from "@/lib/locale"
import { resolveLocalizedField, type ContactContent, type SiteContentField } from "@/lib/site-content"

interface ContactProps {
  showHeader?: boolean
  locale: Locale
  content?: SiteContentField<ContactContent>
}

export function Contact({ showHeader = true, locale, content }: ContactProps) {
  const fallback = getContactContent(locale)
  const configuredContent = resolveLocalizedField(content, locale, fallback)
  const contactContent = { ...fallback, ...configuredContent }

  return (
    <section id="contact" className="py-24 sm:py-32">
      <Container>
        {showHeader && (
          <SectionHeader className="mb-12" title={contactContent.title} subtitle={contactContent.subtitle} />
        )}

        <ContactInfo locale={locale} content={contactContent} />
      </Container>
    </section>
  )
}
