import { Play } from 'lucide-react'
import type { Story } from '../lib/demo'
import type { LangId } from '../lib/languages'
import { t } from '../lib/templates'

/** Three scripted stories that run the real pipeline, for watching without a microphone. */
export default function DemoPicker({ lang, stories, onPick }: { lang: LangId; stories: Story[]; onPick: (s: Story) => void }) {
  return (
    <>
      <h1 className="text-title font-extrabold tracking-tight">{t('demoTitle', lang).display}</h1>
      <ul className="flex flex-col gap-3">
        {stories.map((s, i) => (
          <li key={s.id} className="animate-enter" style={{ animationDelay: `${i * 70}ms` }}>
            <button
              type="button"
              onClick={() => onPick(s)}
              className="group flex w-full items-start gap-4 rounded-3xl border-2 border-line bg-surface p-4 text-left shadow-card transition hover:border-primary/40 active:scale-[0.99]"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-white shadow-lift transition group-hover:scale-105">
                <Play className="size-5 translate-x-px fill-current" aria-hidden="true" />
              </span>
              <span className="flex min-w-0 flex-col gap-1.5">
                <span className="font-bold text-primary">{t(s.title, lang).display}</span>
                <span className="text-small text-ink-2">“{s.text}”</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
