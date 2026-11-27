import { Check, ChevronRight, Copy, FileCheck2, Globe, Info, MessageCircle, Phone } from 'lucide-react'
import { useState } from 'react'
import { bigClass } from '../components/BigButton'
import type { LangId } from '../lib/languages'
import { copyText, loadFamily, type Complaint } from '../lib/storage'
import { t, valueLine, summary, type Key } from '../lib/templates'

const MONO = new Set<Key>(['lblUtr', 'lblCaller', 'lblAmount'])

/** The finished complaint. Prepared for 1930 — never claims to have filed it. */
export default function ComplaintCard({ complaint: c, lang }: { complaint: Complaint; lang: LangId }) {
  const [copied, setCopied] = useState(false)
  const say = (k: Key) => t(k, lang).display
  const text = summary(c)
  const family = loadFamily()
  const wa = `https://wa.me/${family ? '91' + family.phone : ''}?text=${encodeURIComponent(say('waMessage') + '\n\n' + text)}`

  const rows: [Key, string][] = [
    ['lblAmount', valueLine('amount', c.amount, lang).display],
    ['lblTime', valueLine('time', c.time, lang).display],
    ['lblApp', valueLine('app', c.app, lang).display],
    ['lblUtr', valueLine('utr', c.utr, lang).display],
    ['lblCaller', valueLine('caller', c.caller, lang).display],
  ]
  const link =
    'flex min-h-16 items-center gap-3 px-4 font-bold text-primary transition hover:bg-primary-soft/50 [&>svg:first-child]:size-6 [&>svg:first-child]:shrink-0'

  return (
    <>
      <header className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 animate-pop place-items-center rounded-2xl bg-primary text-white shadow-lift">
          <FileCheck2 className="size-7" aria-hidden="true" />
        </span>
        <h1 className="text-title font-extrabold tracking-tight">{say('cardTitle')}</h1>
      </header>

      {/* The ticket: details on top, the English summary for the operator below the tear line. */}
      <article className="overflow-hidden rounded-3xl bg-surface shadow-card ring-1 ring-line">
        <div className="flex items-center justify-between gap-3 bg-danger-soft px-5 py-3">
          <span className="text-small font-bold text-ink-2">{say('lblScam')}</span>
          <span className="text-right font-bold text-danger">{say(`scam_${c.scamType}`)}</span>
        </div>
        <dl className="flex flex-col divide-y divide-line px-5">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-4 py-3">
              <dt className="shrink-0 text-small text-ink-2">{say(label)}</dt>
              <dd className={`text-right font-bold break-words ${MONO.has(label) ? 'font-mono text-[19px] tracking-tight tabular-nums' : ''}`}>{value}</dd>
            </div>
          ))}
        </dl>

        <div aria-hidden="true" className="relative my-1 h-6">
          <span className="absolute top-0 -left-3 size-6 rounded-full bg-paper ring-1 ring-line" />
          <span className="absolute top-0 -right-3 size-6 rounded-full bg-paper ring-1 ring-line" />
          <span className="absolute inset-x-5 top-1/2 border-t-2 border-dashed border-line" />
        </div>

        <section className="flex flex-col gap-3 px-5 pt-1 pb-5">
          <h2 className="text-small font-bold text-ink-2">{say('forOperator')}</h2>
          <p lang="en" className="text-[18px] leading-relaxed">
            {text}
          </p>
          <button
            type="button"
            onClick={async () => {
              if (await copyText(text)) {
                setCopied(true)
                setTimeout(() => setCopied(false), 2500)
              }
            }}
            className={`flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 font-bold transition active:scale-[0.98] ${
              copied ? 'border-primary bg-primary text-white' : 'border-line bg-surface text-primary hover:border-primary/40'
            }`}
          >
            {copied ? <Check className="size-5 animate-pop" aria-hidden="true" /> : <Copy className="size-5" aria-hidden="true" />}
            {copied ? say('copied') : say('copyComplaint')}
          </button>
          <p role="status" className="sr-only">
            {copied ? say('copied') : ''}
          </p>
        </section>
      </article>

      <a href="tel:1930" className={bigClass('danger')}>
        <Phone aria-hidden="true" />
        {say('call1930')}
      </a>

      <nav className="flex flex-col divide-y divide-line overflow-hidden rounded-3xl bg-surface shadow-card ring-1 ring-line">
        <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className={link}>
          <Globe aria-hidden="true" />
          <span className="flex-1">{say('openPortal')}</span>
          <ChevronRight className="size-5 text-ink-2" aria-hidden="true" />
        </a>
        <a href={wa} target="_blank" rel="noopener noreferrer" className={link}>
          <MessageCircle aria-hidden="true" />
          <span className="flex-1">
            {say('whatsappFamily')}
            {family ? ` (${family.name || family.phone})` : ''}
          </span>
          <ChevronRight className="size-5 text-ink-2" aria-hidden="true" />
        </a>
      </nav>

      <p className="flex gap-3 text-small text-ink-2">
        <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        {say('footer')}
      </p>
    </>
  )
}
