import { FileCheck2, Lock, Mic, Phone, RotateCcw, ShieldAlert, TriangleAlert } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import type { LangId } from '../lib/languages'
import { t, type Key } from '../lib/templates'

const TONES = {
  paper: 'bg-paper text-ink',
  danger: 'bg-danger text-white [&_:focus-visible]:outline-white',
  warn: 'bg-warn text-white [&_:focus-visible]:outline-white',
}
type Tone = keyof typeof TONES

/** Ruko's mark: a stop sign with an exclamation. "Ruko" means "stop". */
export function Logo({ className = 'size-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`shrink-0 ${className}`} aria-hidden="true">
      <path d="M10.2 1h11.6L31 10.2v11.6L21.8 31H10.2L1 21.8V10.2z" fill="#c22a1d" />
      <path d="M10.6 2h10.8L30 10.6v10.8L21.4 30H10.6L2 21.4V10.6z" fill="none" stroke="#fff" strokeOpacity=".35" />
      <rect x="14" y="7" width="4" height="12" rx="2" fill="#fff" />
      <circle cx="16" cy="24" r="2.4" fill="#fff" />
    </svg>
  )
}

/** Wide screens only: what Ruko is, beside the phone-sized app. */
function SidePanel({ lang }: { lang: LangId }) {
  const say = (k: Key) => t(k, lang).display
  const steps: [typeof Mic, Key][] = [
    [Mic, 'how1'],
    [ShieldAlert, 'how2'],
    [FileCheck2, 'how3'],
  ]
  return (
    <aside className="hidden max-w-md flex-col gap-10 text-ink lg:flex">
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <Logo className="size-12" />
          <span className="text-title font-extrabold tracking-tight text-primary">Ruko</span>
        </div>
        <p className="text-display font-extrabold tracking-tight text-balance">{say('tagline')}</p>
        <p className="text-ink-2">{say('sideLead')}</p>
      </div>
      <ol className="flex flex-col gap-5">
        {steps.map(([Icon, key], i) => (
          <li key={key} className="flex gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface text-primary shadow-card">
              <Icon className="size-6" />
            </span>
            <p className="pt-2 text-[19px] leading-snug">
              <span className="mr-2 font-extrabold text-primary">{i + 1}.</span>
              {say(key)}
            </p>
          </li>
        ))}
      </ol>
      <p className="flex gap-3 border-t border-line pt-6 text-small text-ink-2">
        <Lock className="mt-0.5 size-5 shrink-0" />
        {say('privacyNote')}
      </p>
    </aside>
  )
}

type Props = { lang: LangId; tone: Tone; notice: Key | null; stepKey: string; onStartOver?: () => void; children: ReactNode }

/** Every screen: "Shuru se" on top (not on Home), the yellow banner, and the 1930 pill at the bottom. */
export default function Shell({ lang, tone, notice, stepKey, onStartOver, children }: Props) {
  const frame = useRef<HTMLDivElement>(null)

  // A new step starts at the top, on phones (window) and in the desktop frame alike.
  useEffect(() => {
    window.scrollTo({ top: 0 })
    frame.current?.scrollTo({ top: 0 })
  }, [stepKey])

  const pill =
    tone === 'paper' ? 'border-danger/25 bg-surface text-danger hover:bg-danger-soft' : 'border-white/40 bg-white text-danger hover:bg-white/90'

  return (
    <div className={`min-h-dvh transition-colors duration-500 lg:bg-paper ${TONES[tone]} lg:flex lg:items-center lg:justify-center lg:gap-20 lg:px-10 lg:py-6`}>
      <SidePanel lang={lang} />
      <div
        ref={frame}
        className={`${TONES[tone]} transition-colors duration-500 lg:h-[min(900px,calc(100dvh-48px))] lg:w-[440px] lg:shrink-0 lg:overflow-y-auto lg:[scrollbar-width:none] lg:rounded-[40px] lg:shadow-[0_40px_80px_-40px_rgb(23_25_30/0.45)] lg:ring-1 lg:ring-ink/10`}
      >
        <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col gap-5 px-4 pt-5 pb-3 lg:min-h-full">
          {onStartOver && (
            <button
              type="button"
              onClick={onStartOver}
              className="flex min-h-12 items-center gap-2 self-start rounded-full px-3 text-small font-bold opacity-80 transition hover:bg-current/10 hover:opacity-100"
            >
              <RotateCcw className="size-5" aria-hidden="true" />
              {t('startOver', lang).display}
            </button>
          )}
          {notice && (
            <p role="alert" className="flex animate-enter gap-3 rounded-2xl border-2 border-warn/30 bg-warn-soft p-4 text-small font-bold text-ink">
              <TriangleAlert className="mt-0.5 size-5 shrink-0 text-warn" aria-hidden="true" />
              {t(notice, lang).display}
            </p>
          )}
          <div key={stepKey} className="flex flex-1 animate-enter flex-col gap-5">
            {children}
          </div>
          <div className="flex justify-center pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            <a
              href="tel:1930"
              className={`flex min-h-12 items-center gap-2 rounded-full border-2 px-5 text-small font-bold shadow-card transition ${pill}`}
            >
              <Phone className="size-5" aria-hidden="true" />
              {t('help1930', lang).display}
            </a>
          </div>
        </main>
      </div>
    </div>
  )
}
