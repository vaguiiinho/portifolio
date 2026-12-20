import { fetchStats } from "./api/stats"
import type { ApiStats } from "./api/types"
import type { Locale } from "./locale"

export interface HeroStat {
  value: string
  label: string
}

const YEARS_OF_EXPERIENCE = 5

const heroStatLabels = {
  pt: { cases: "Cases publicados", visits: "Visitas rastreadas", experience: "Anos de experiência" },
  en: { cases: "Published cases", visits: "Tracked visits", experience: "Years of experience" },
} as const satisfies Record<Locale, Record<string, string>>

const numberFormatter = (locale: Locale) => new Intl.NumberFormat(locale === "en" ? "en-US" : "pt-BR")

export function mapHeroStats(data: ApiStats | null, locale: Locale): HeroStat[] {
  const labels = heroStatLabels[locale]
  const experience = { value: `${YEARS_OF_EXPERIENCE}+`, label: labels.experience }

  // Without live data we only show what is known to be true, never placeholder numbers.
  if (!data) return [experience]

  const format = numberFormatter(locale)
  return [
    { value: format.format(data.projectsCount), label: labels.cases },
    { value: format.format(data.visitors), label: labels.visits },
    experience,
  ]
}

export async function fetchHeroStats(locale: Locale): Promise<HeroStat[]> {
  try {
    return mapHeroStats(await fetchStats(), locale)
  } catch {
    return mapHeroStats(null, locale)
  }
}
