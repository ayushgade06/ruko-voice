import { LANGS, type LangId } from '../lib/languages'

type Props = { value: LangId; onChange: (id: LangId) => void }

/** Native radios styled as chips: one tap to switch, arrow keys and screen readers work for free. */
export default function LanguageChip({ value, onChange }: Props) {
  return (
    <fieldset className="grid grid-cols-2 gap-2">
      <legend className="sr-only">भाषा / Language</legend>
      {Object.values(LANGS).map((l) => {
        const on = value === l.id
        return (
          <label key={l.id} lang={l.recognition}>
            <input type="radio" name="lang" checked={on} onChange={() => onChange(l.id)} className="peer sr-only" />
            <span
              className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-primary px-3 font-bold peer-focus-visible:outline-4 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink ${
                on ? 'bg-primary text-white' : 'bg-white text-primary'
              }`}
            >
              {on && <span aria-hidden="true">✓</span>}
              {l.label}
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}
