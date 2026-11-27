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
  return (
    <>
      <svg viewBox="0 0 24 24" className="size-28 self-center" aria-hidden="true">
        {fraud ? (
          <>
            <path d="M12 2 1 21h22L12 2z" fill="#fff" />
            <path d="M11 9h2v6h-2zm0 8h2v2h-2z" fill="#C62828" />
          </>
        ) : (
          <>
            <circle cx="12" cy="12" r="11" fill="#fff" />
            <path d="M12 6a4 4 0 0 0-4 4h2a2 2 0 1 1 3 1.73c-.9.52-2 1.3-2 3.27h2c0-1 .5-1.4 1.3-1.9A4 4 0 0 0 12 6zm-1 11h2v2h-2z" fill="#B45309" />
          </>
        )}
      </svg>
      <h1 className="text-center text-[40px] leading-tight font-black">{say(fraud ? 'fraudTitle' : 'unsureTitle')}</h1>
      <p className="text-title font-bold">{say(fraud ? 'fraudLine' : 'unsureLine')}</p>
      {fraud && <p className="font-bold">{say(`reason_${screen.scamType}`)}</p>}
      {ai && <p className="self-start rounded-full border-2 border-white px-3 py-1 text-base font-bold">✦ {say('aiChecked')}</p>}
      <div className="mt-auto flex flex-col gap-3">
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
