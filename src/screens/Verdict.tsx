import { CircleHelp, ShieldAlert, Sparkles } from 'lucide-react'
import BigButton from '../components/BigButton'
import type { ScamType } from '../lib/classify'
import type { LangId } from '../lib/languages'
import { t, type Key } from '../lib/templates'

type Props = {
  screen: { kind: 'fraud' | 'unsure'; scamType: ScamType }
  lang: LangId
  ai: boolean
  onReport: () => void
  onDone: () => void
}

/** FRAUD (red) or UNSURE (amber). There is no green / "safe" result anywhere in Ruko. */
export default function Verdict({ screen, lang, ai, onReport, onDone }: Props) {
  const fraud = screen.kind === 'fraud'
  const say = (k: Key) => t(k, lang).display
  const Icon = fraud ? ShieldAlert : CircleHelp
  return (
    <>
      <div className="relative mt-2 grid size-28 place-items-center self-center">
        <span aria-hidden="true" className="absolute inset-0 animate-breathe rounded-full bg-white/30 [animation-iteration-count:2]" />
        <span className={`relative grid size-full animate-pop place-items-center rounded-full bg-white shadow-lift ${fraud ? 'text-danger' : 'text-warn'}`}>
          <Icon className="size-16" strokeWidth={2.25} aria-hidden="true" />
        </span>
      </div>
      <h1 className="text-center text-display font-extrabold tracking-tight text-balance">{say(fraud ? 'fraudTitle' : 'unsureTitle')}</h1>
      <p className="text-center text-title font-bold text-balance">{say(fraud ? 'fraudLine' : 'unsureLine')}</p>
      {fraud && <p className="rounded-3xl bg-black/15 p-5 ring-1 ring-white/20">{say(`reason_${screen.scamType}`)}</p>}
      {ai && (
        <p className="flex items-center gap-2 self-center rounded-full bg-white/15 px-4 py-1.5 text-small font-bold ring-1 ring-white/30">
          <Sparkles className="size-4" aria-hidden="true" />
          {say('aiChecked')}
        </p>
      )}
      <div className="mt-auto flex flex-col gap-3 pt-2">
        <BigButton variant="light" onClick={onReport}>
          {say('reportFromVerdict')}
        </BigButton>
        <BigButton variant="outline" onClick={onDone}>
          {say('okBtn')}
        </BigButton>
      </div>
    </>
  )
}
