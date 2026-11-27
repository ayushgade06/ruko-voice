import type { ReactNode } from 'react'
import type { LangId } from '../lib/languages'
import { t, type Key } from '../lib/templates'

const TONES = { paper: 'bg-paper text-ink', danger: 'bg-danger text-white', warn: 'bg-warn text-white' }

type Props = { lang: LangId; tone: keyof typeof TONES; notice: Key | null; onStartOver?: () => void; children: ReactNode }

/** Every screen: "Shuru se" on top (not on Home), the yellow banner, and the 1930 pill at the bottom. */
export default function Shell({ lang, tone, notice, onStartOver, children }: Props) {
  return (
    <div className={`min-h-dvh ${TONES[tone]}`}>
      <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col gap-5 px-4 py-5">
        {onStartOver && (
          <button
            type="button"
            onClick={onStartOver}
            className="flex min-h-12 items-center gap-2 self-start rounded-full border-2 border-current px-4 font-bold focus-visible:outline-4 focus-visible:outline-offset-2"
          >
            <span aria-hidden="true">↺</span>
            {t('startOver', lang).display}
          </button>
        )}
        {notice && (
          <p role="alert" className="rounded-2xl border-2 border-warn bg-amber-100 p-4 font-bold text-ink">
            <span aria-hidden="true">⚠️ </span>
            {t(notice, lang).display}
          </p>
        )}
        <div className="flex flex-1 flex-col gap-5">{children}</div>
        <a
          href="tel:1930"
          className="mx-auto flex min-h-12 items-center gap-2 rounded-full border-2 border-danger bg-white px-5 font-bold text-danger shadow focus-visible:outline-4 focus-visible:outline-ink"
        >
          <span aria-hidden="true">📞</span>
          {t('help1930', lang).display}
        </a>
      </main>
    </div>
  )
}
