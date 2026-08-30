import { Github, Linkedin, Mail, MessageCircle, Phone, UserRound } from "lucide-react"
import { AppLink } from "@/components/ui/app-link"
import { FadeIn } from "@/components/ui/fade-in"
import type { Locale } from "@/lib/locale"
import type { ContactContent } from "@/lib/site-content"

interface ContactInfoProps {
  locale: Locale
  content: ContactContent
}

export function ContactInfo({ locale, content: contactContent }: ContactInfoProps) {
  const whatsappNumber = contactContent.whatsapp.replace(/\D/g, "")
  const items = [
    { label: locale === "en" ? "NAME" : "NOME", value: contactContent.name, icon: UserRound },
    {
      label: locale === "en" ? "CONTACT" : "CONTATO",
      value: contactContent.phone,
      href: `tel:${contactContent.phone.replace(/[^\d+]/g, "")}`,
      icon: Phone,
      actionHref: `https://wa.me/${whatsappNumber}`,
    },
    { label: "EMAIL", value: contactContent.email, href: `mailto:${contactContent.email}`, icon: Mail },
    { label: "LINKEDIN", value: contactContent.linkedin.replace(/^https?:\/\/(www\.)?/, ""), href: contactContent.linkedin, icon: Linkedin },
    { label: "GITHUB", value: contactContent.github.replace(/^https?:\/\/(www\.)?/, ""), href: contactContent.github, icon: Github },
  ]

  return (
    <FadeIn direction="left" className="mx-auto w-full max-w-4xl space-y-8">
      <div className="max-w-2xl">
        <h3 className="text-xl font-semibold mb-2">{contactContent.contactTitle}</h3>
        <p className="text-muted-foreground text-pretty leading-relaxed">
          {contactContent.contactDescription}
        </p>
        <p className="mt-4 text-sm text-muted-foreground">
          {contactContent.contactNote}
        </p>
      </div>

      <dl className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        {items.map((item) => {
          const Icon = item.icon
          const content = (
            <div className="flex min-w-0 items-center gap-4">
              <div className="rounded-2xl bg-secondary p-3 text-accent"><Icon className="h-5 w-5" /></div>
              <div className="min-w-0">
                <dt className="text-xs font-semibold tracking-[0.22em] text-muted-foreground">{item.label}</dt>
                <dd className="mt-1 break-all font-medium">{item.value}</dd>
              </div>
            </div>
          )

          return (
            <div key={item.label} className="flex items-center justify-between gap-4 border-b border-border p-5 last:border-b-0">
              {item.href ? <AppLink href={item.href} target={item.href.startsWith("http") ? "_blank" : undefined} className="min-w-0 flex-1 transition-colors hover:text-accent">{content}</AppLink> : content}
              {item.actionHref && (
                <AppLink href={item.actionHref} target="_blank" aria-label="WhatsApp" className="rounded-full border border-border bg-secondary p-3 text-emerald-400 transition hover:border-emerald-400/50">
                  <MessageCircle className="h-5 w-5" />
                </AppLink>
              )}
            </div>
          )
        })}
      </dl>
    </FadeIn>
  )
}
