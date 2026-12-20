import { Container } from "./container"
import { BackgroundEffects } from "./background-effects"
import { HeroContent } from "./hero-content"
import { fetchHeroStats } from "@/lib/stats"
import type { Locale } from "@/lib/locale"

interface HeroProps {
  locale: Locale
  showServices?: boolean
}

export async function Hero({ locale, showServices = true }: HeroProps) {
  const stats = await fetchHeroStats(locale)

  return (
    <section id="home" className="relative min-h-screen flex items-center pt-16 overflow-hidden">
      <BackgroundEffects />

      <Container className="py-20 lg:py-32">
        <div className="max-w-4xl">
          <HeroContent stats={stats} locale={locale} showServices={showServices} />
        </div>
      </Container>
    </section>
  )
}
