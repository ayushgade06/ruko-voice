import { Check, Clock3, Hash, IndianRupee, PencilLine, PhoneIncoming, SendHorizontal, Smartphone } from 'lucide-react'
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
import type { Field } from '../lib/demo'
import { MIC_ANSWER } from './Question'

const APPS: AppName[] = ['PhonePe', 'Google Pay', 'Paytm', 'BHIM', 'Bank app', 'Other']

const META: Record<Field, [Key, typeof Clock3]> = {
  amount: ['lblAmount', IndianRupee],
  time: ['lblTime', Clock3],
  app: ['lblApp', Smartphone],
  utr: ['lblUtr', Hash],
  caller: ['lblCaller', PhoneIncoming],
}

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

const tile =
  'flex min-h-16 items-center justify-center rounded-[18px] border-2 border-line bg-surface p-3 text-center font-bold leading-tight text-primary shadow-card transition hover:border-primary/40 active:scale-[0.98] active:bg-primary-soft'

/** One complaint question at a time: ask -> (voice | tap | type) -> "Sahi hai?" */
export default function ReportStep({ state, screen, fallback, onMic, onLang, onText, onValue, onYesNo }: Props) {
  const { lang, mic, reply } = state
  const [draft, setDraft] = useState('')
  const say = (k: Key) => t(k, lang).display
  const { field, stage } = screen
  const step = FIELDS.indexOf(field) + 1
  const [label, Icon] = META[field]
  const showInputs = stage !== 'confirm' && (stage === 'fallback' || fallback)

  return (
    <>
      <div className="flex flex-col gap-3">
        <div aria-hidden="true" className="grid grid-cols-5 gap-1.5">
          {FIELDS.map((f, i) => (
            <span key={f} className="h-1.5 overflow-hidden rounded-full bg-line">
              <span className={`block h-full rounded-full bg-primary transition-transform duration-500 ease-out ${i < step ? 'translate-x-0' : '-translate-x-full'}`} />
            </span>
          ))}
        </div>
        <p className="flex items-center justify-between text-small font-bold">
          <span className="flex items-center gap-2 text-primary">
            <Icon className="size-5" aria-hidden="true" />
            {say(label)}
          </span>
          <span className="text-ink-2">{step} / 5</span>
        </p>
      </div>

      <RukoSays big lines={reply.map((r) => t(r.key, lang, r.text).display)} />
      {canListen && <MicButton compact state={mic} label={say(MIC_ANSWER[mic])} onClick={onMic} />}
      <Transcript text={state.interim} />

      {stage === 'confirm' && (
        <div className="mt-auto grid grid-cols-2 gap-3">
          <BigButton onClick={() => onYesNo(true)}>
            <Check aria-hidden="true" />
            {say('yes')}
          </BigButton>
          <BigButton variant="quiet" onClick={() => onYesNo(false)}>
            <PencilLine aria-hidden="true" />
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
          <label className="flex min-h-18 items-center gap-3 rounded-[20px] border-2 border-line bg-surface px-4 shadow-card transition focus-within:border-primary">
            <Icon className="size-7 shrink-0 text-ink-2" aria-hidden="true" />
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              aria-label={say('numberHere')}
              placeholder={say('numberHere')}
              className="min-w-0 flex-1 bg-transparent py-3 text-title font-bold tracking-wide tabular-nums outline-none placeholder:text-small placeholder:font-normal placeholder:tracking-normal placeholder:text-ink-2/70"
            />
          </label>
          <BigButton type="submit">
            {say('send')}
            <SendHorizontal aria-hidden="true" />
          </BigButton>
          {field !== 'amount' && (
            <BigButton variant="quiet" onClick={() => onText('skip')}>
              {say('skipBtn')}
            </BigButton>
          )}
        </form>
      )}

      {(stage === 'fallback' || state.attempts >= 2) && (
        <section className="flex flex-col gap-2">
          <p className="text-small font-bold text-primary">{say('otherLang')}</p>
          <LanguageChip value={lang} onChange={onLang} />
        </section>
      )}
    </>
  )
}
