"use client"

import { useState, type FormEvent } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Loader2, PencilLine, X } from "lucide-react"
import { RemoveScroll } from "react-remove-scroll"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { updateConfig } from "@/lib/api"
import { getContactContent } from "@/lib/content/localized"
import type { Locale } from "@/lib/locale"
import type { SiteConfig } from "@/lib/site-config"
import { type ContactContent, type LocalizedContent } from "@/lib/site-content"

interface Props {
  open: boolean
  config: SiteConfig
  locale: Locale
  onClose: () => void
  onSaved: () => Promise<void> | void
}

const contactFields: Array<{ field: keyof ContactContent; label: string; type?: string; rows?: number }> = [
  { field: "title", label: "Título" },
  { field: "subtitle", label: "Subtítulo", rows: 2 },
  { field: "contactTitle", label: "Título dos contatos" },
  { field: "contactDescription", label: "Descrição", rows: 2 },
  { field: "contactNote", label: "Nota" },
  { field: "name", label: "Nome" },
  { field: "phone", label: "Telefone" },
  { field: "whatsapp", label: "WhatsApp" },
  { field: "email", label: "E-mail", type: "email" },
  { field: "linkedin", label: "LinkedIn", type: "url" },
  { field: "github", label: "GitHub", type: "url" },
]

function resolve(value: SiteConfig["contactContent"], locale: Locale): ContactContent {
  const fallback = getContactContent(locale)
  if (!value) return { ...fallback }

  const configured = "pt" in value || "en" in value
    ? (value as LocalizedContent<Partial<ContactContent>>)[locale] ??
      (value as LocalizedContent<Partial<ContactContent>>).pt
    : (value as Partial<ContactContent>)

  return { ...fallback, ...configured }
}

function normalize(content: ContactContent): ContactContent {
  return Object.fromEntries(
    Object.entries(content).map(([key, value]) => [key, value.trim()]),
  ) as unknown as ContactContent
}

export function ContactContentModal({ open, config, locale, onClose, onSaved }: Props) {
  const [activeLocale, setActiveLocale] = useState<Locale>(locale)
  const [drafts, setDrafts] = useState<Record<Locale, ContactContent>>(() => ({
    pt: resolve(config.contactContent, "pt"),
    en: resolve(config.contactContent, "en"),
  }))
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const draft = drafts[activeLocale]

  function updateField(field: keyof ContactContent, value: string) {
    setDrafts((current) => ({
      ...current,
      [activeLocale]: { ...current[activeLocale], [field]: value },
    }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    try {
      setIsSubmitting(true)
      setError(null)
      await updateConfig({ contactContent: { pt: normalize(drafts.pt), en: normalize(drafts.en) } })
      await onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao salvar o conteúdo de contato.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <RemoveScroll enabled>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
            <motion.form initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} onSubmit={submit} className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl">
              <button type="button" onClick={onClose} className="absolute right-4 top-4 rounded-full bg-secondary/80 p-2" aria-label="Fechar"><X className="h-5 w-5" /></button>
              <div className="space-y-6 p-8">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/60 px-3 py-1 text-xs text-muted-foreground"><PencilLine className="h-4 w-4" />Contato</div>
                  <h2 className="mt-3 text-2xl font-bold">Editar informações de contato</h2>
                  <p className="mt-2 text-sm text-muted-foreground">Os dados aparecem na página pública e podem ser alterados sem novo deploy.</p>
                  <div className="mt-3 inline-flex rounded-full border border-border p-1">
                    {(["pt", "en"] as Locale[]).map((item) => <button key={item} type="button" onClick={() => setActiveLocale(item)} className={`rounded-full px-4 py-2 text-sm ${activeLocale === item ? "bg-secondary" : "text-muted-foreground"}`}>{item.toUpperCase()}</button>)}
                  </div>
                </div>
                <section className="grid gap-4 md:grid-cols-2">
                  {contactFields.map(({ field, label, type, rows }) => (
                    <div key={field} className={rows ? "md:col-span-2" : undefined}>
                      <FormField id={`contact-${field}`} name={field} label={label} type={type} rows={rows} required value={draft[field]} onChange={(event) => updateField(field, event.target.value)} />
                    </div>
                  ))}
                </section>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <div className="flex justify-end gap-3 border-t border-border pt-4">
                  <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
                  <Button type="submit" disabled={isSubmitting}>{isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}Salvar contato</Button>
                </div>
              </div>
            </motion.form>
          </motion.div>
        </RemoveScroll>
      )}
    </AnimatePresence>
  )
}
