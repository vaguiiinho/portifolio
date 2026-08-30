import { Container } from "./container"
import { TechStack } from "./tech-stack"
import { SectionHeader } from "./section-header"
import { getAboutContent } from "@/lib/content/localized"
import type { Locale } from "@/lib/locale"
import { resolveLocalizedField, type SiteContentField } from "@/lib/site-content"

interface AboutProps {
  showHeader?: boolean
  locale: Locale
  content?: SiteContentField<string[]>
}

export function About({ showHeader = true, locale, content }: AboutProps) {
  const aboutContent = getAboutContent(locale)
  const bio = resolveLocalizedField(content, locale, aboutContent.bio)

  return (
    <section id="about" className={`bg-secondary/30 ${showHeader ? "py-14 sm:py-20" : "py-10 sm:py-12"}`}>
      <Container>
        {showHeader && (
          <SectionHeader className="mb-12" title={aboutContent.title} subtitle={aboutContent.subtitle} />
        )}

        <div className="max-w-4xl space-y-6">
            <div className="prose prose-invert max-w-none">
              {bio.map((paragraph, index) => (
                <p key={index} className="text-lg text-muted-foreground leading-relaxed text-pretty">
                  {paragraph}
                </p>
              ))}
            </div>

            <TechStack locale={locale} />
        </div>
      </Container>
    </section>
  )
}
