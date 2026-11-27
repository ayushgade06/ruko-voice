import { LANGS, type LangId } from '../lib/languages'

type Props = { value: LangId; onChange: (id: LangId) => void }

/** Native radios styled as a segmented control: one tap to switch, arrow keys and screen readers work for free. */
export default function LanguageChip({ value, onChange }: Props) {
  return (
    <fieldset className="grid grid-cols-4 gap-1 rounded-2xl bg-sunk p-1">
      <legend className="sr-only">भाषा / Language</legend>
      {Object.values(LANGS).map((l) => (
        <label key={l.id} lang={l.recognition} className="min-w-0">
          <input type="radio" name="lang" checked={value === l.id} onChange={() => onChange(l.id)} className="peer sr-only" />
          <span className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl px-1 text-small font-bold whitespace-nowrap text-ink-2 transition duration-200 ease-out peer-checked:bg-surface peer-checked:text-primary peer-checked:shadow-card peer-focus-visible:outline-3 peer-focus-visible:outline-primary hover:text-ink">
            {l.label}
          </span>
        </label>
      ))}
    </fieldset>
  )
}
