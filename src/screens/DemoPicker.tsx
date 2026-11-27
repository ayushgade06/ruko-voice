import type { Story } from '../lib/demo'
import type { LangId } from '../lib/languages'
import { t } from '../lib/templates'

/** Three scripted stories that run the real pipeline, for watching without a microphone. */
export default function DemoPicker({ lang, stories, onPick }: { lang: LangId; stories: Story[]; onPick: (s: Story) => void }) {
  return (
    <>
      <h1 className="text-title font-black text-primary">{t('demoTitle', lang).display}</h1>
      {stories.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => onPick(s)}
          className="flex flex-col gap-2 rounded-2xl border-2 border-primary bg-white p-4 text-left shadow focus-visible:outline-4 focus-visible:outline-ink"
        >
          <span className="font-bold text-primary">
            ▶ {s.id}. {t(s.title, lang).display}
          </span>
          <span className="text-lg">“{s.text}”</span>
        </button>
      ))}
    </>
  )
}
