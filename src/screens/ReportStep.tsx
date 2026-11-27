import { useState } from 'react'
import BigButton from '../components/BigButton'
import LanguageChip from '../components/LanguageChip'
import MicButton from '../components/MicButton'
import Transcript, { RukoSays } from '../components/Transcript'
import type { LangId } from '../lib/languages'
import type { AppName } from '../lib/parse'
import { canListen } from '../lib/speech'
import { appLine, t, type Key } from '../lib/templates'
import { FIELDS, type Draft, type ReportScreen, type State } from '../App'
import { MIC_ANSWER } from './Question'

const APPS: AppName[] = ['PhonePe', 'Google Pay', 'Paytm', 'BHIM', 'Bank app', 'Other']

/** The five time buttons, as absolute times computed at tap. */
const TIMES: [Key, () => Date][] = [
  ['tNow', () => new Date()],
  ['tHalf', () => new Date(Date.now() - 30 * 60_000)],
  ['tHours', () => new Date(Date.now() - 90 * 60_000)],
  [
    'tMorning',
    () => {
      const d = new Date()
      d.setHours(9, 0, 0, 0)
      return d
    },
  ],
  ['tYesterday', () => new Date(Date.now() - 24 * 3_600_000)],
]

type Props = {
  state: State
  screen: ReportScreen
  fallback: boolean
  onMic: () => void
  onLang: (id: LangId) => void
  onText: (text: string) => void
  onValue: (v: Draft[keyof Draft]) => void
  onYesNo: (yes: boolean) => void
}

/** One complaint question at a time: ask -> (voice | tap | type) -> "Sahi hai?" */
export default function ReportStep({ state, screen, fallback, onMic, onLang, onText, onValue, onYesNo }: Props) {
  const { lang, mic, reply } = state
  const [draft, setDraft] = useState('')
  const say = (k: Key) => t(k, lang).display
  const { field, stage } = screen
  const showInputs = stage !== 'confirm' && (stage === 'fallback' || fallback)
  const tile =
    'flex min-h-16 items-center justify-center rounded-2xl border-2 border-primary bg-white p-3 text-center font-bold text-primary shadow focus-visible:outline-4 focus-visible:outline-ink'

  return (
    <>
      <p className="font-bold text-primary" aria-label={`${FIELDS.indexOf(field) + 1} / 5`}>
        {FIELDS.map((f) => (
          <span key={f} aria-hidden="true" className={`mr-1 inline-block h-2 w-10 rounded-full ${FIELDS.indexOf(f) <= FIELDS.indexOf(field) ? 'bg-primary' : 'bg-primary/20'}`} />
        ))}
      </p>
      <RukoSays big lines={reply.map((r) => t(r.key, lang, r.text).display)} />
      {canListen && <MicButton compact state={mic} label={say(MIC_ANSWER[mic])} onClick={onMic} />}
      <Transcript text={state.interim} />

      {stage === 'confirm' && (
        <div className="mt-auto grid grid-cols-2 gap-3">
          <BigButton onClick={() => onYesNo(true)}>{say('yes')}</BigButton>
          <BigButton variant="quiet" onClick={() => onYesNo(false)}>
            {say('no')}
          </BigButton>
        </div>
      )}

      {showInputs && field === 'time' && (
        <div className="grid grid-cols-2 gap-3">
          {TIMES.map(([key, at]) => (
            <button key={key} type="button" className={tile} onClick={() => onValue(at().toISOString())}>
              {say(key)}
            </button>
          ))}
        </div>
      )}

      {showInputs && field === 'app' && (
        <div className="grid grid-cols-2 gap-3">
          {APPS.map((app) => (
            <button key={app} type="button" className={tile} onClick={() => onValue(app)}>
              {appLine(app, lang).display}
            </button>
          ))}
        </div>
      )}

      {showInputs && (field === 'amount' || field === 'utr' || field === 'caller') && (
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (!draft.trim()) return
            onText(draft)
            setDraft('')
          }}
        >
          {/* type=text, not number: it must accept a whole pasted bank SMS. */}
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label={say('numberHere')}
            placeholder={say('numberHere')}
            className="min-h-16 w-full rounded-2xl border-2 border-ink bg-white px-4 text-title font-bold tracking-wider placeholder:text-body placeholder:font-normal placeholder:tracking-normal focus-visible:outline-4 focus-visible:outline-primary"
          />
          <BigButton type="submit">{say('send')}</BigButton>
          {field !== 'amount' && (
            <BigButton variant="quiet" onClick={() => onText('skip')}>
              {say('skipBtn')}
            </BigButton>
          )}
        </form>
      )}

      {(stage === 'fallback' || state.attempts >= 2) && (
        <section className="flex flex-col gap-2">
          <p className="font-bold text-primary">{say('otherLang')}</p>
          <LanguageChip value={lang} onChange={onLang} />
        </section>
      )}
    </>
  )
}
