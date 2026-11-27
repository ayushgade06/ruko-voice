import { useState } from 'react'
import BigButton, { bigClass } from '../components/BigButton'
import type { LangId } from '../lib/languages'
import { copyText, loadFamily, type Complaint } from '../lib/storage'
import { t, valueLine, summary, type Key } from '../lib/templates'

/** The finished complaint. Prepared for 1930 — never claims to have filed it. */
export default function ComplaintCard({ complaint: c, lang }: { complaint: Complaint; lang: LangId }) {
  const [copied, setCopied] = useState(false)
  const say = (k: Key) => t(k, lang).display
  const text = summary(c)
  const family = loadFamily()
  const wa = `https://wa.me/${family ? '91' + family.phone : ''}?text=${encodeURIComponent(say('waMessage') + '\n\n' + text)}`

  const rows: [Key, string][] = [
    ['lblScam', say(`scam_${c.scamType}`)],
    ['lblAmount', valueLine('amount', c.amount, lang).display],
    ['lblTime', valueLine('time', c.time, lang).display],
    ['lblApp', valueLine('app', c.app, lang).display],
    ['lblUtr', valueLine('utr', c.utr, lang).display],
    ['lblCaller', valueLine('caller', c.caller, lang).display],
  ]

  return (
    <>
      <h1 className="text-title font-black text-primary">✓ {say('cardTitle')}</h1>

      <dl className="flex flex-col divide-y-2 divide-ink/10 rounded-2xl border-2 border-ink/20 bg-white">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col px-4 py-2">
            <dt className="text-base font-bold text-ink/70">{say(label)}</dt>
            <dd className="font-bold break-words">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="flex flex-col gap-2">
        <h2 className="text-base font-bold text-ink/70">{say('forOperator')}</h2>
        <p lang="en" className="rounded-2xl border-2 border-primary bg-primary/5 p-4 text-lg leading-relaxed">
          {text}
        </p>
      </section>

      <a href="tel:1930" className={bigClass('danger')}>
        <span aria-hidden="true">📞</span> {say('call1930')}
      </a>
      <BigButton
        variant="quiet"
        onClick={async () => {
          if (await copyText(text)) {
            setCopied(true)
            setTimeout(() => setCopied(false), 2500)
          }
        }}
      >
        {copied ? `✓ ${say('copied')}` : say('copyComplaint')}
      </BigButton>
      <p role="status" className="sr-only">
        {copied ? say('copied') : ''}
      </p>

      <div className="flex flex-col gap-2">
        <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="min-h-12 font-bold text-primary underline underline-offset-4">
          🌐 {say('openPortal')}
        </a>
        <a href={wa} target="_blank" rel="noopener noreferrer" className="min-h-12 font-bold text-primary underline underline-offset-4">
          💬 {say('whatsappFamily')}
          {family ? ` (${family.name || family.phone})` : ''}
        </a>
      </div>

      <p className="text-base text-ink/80">{say('footer')}</p>
    </>
  )
}
