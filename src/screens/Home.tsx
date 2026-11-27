import { CircleHelp, IndianRupee, KeyRound, PlayCircle, SendHorizontal, Settings2, Smartphone } from 'lucide-react'
import { useState } from 'react'
import BigButton from '../components/BigButton'
import LanguageChip from '../components/LanguageChip'
import MicButton from '../components/MicButton'
import { Logo } from '../components/Shell'
import Transcript, { RukoSays } from '../components/Transcript'
import type { RedFlag } from '../lib/classify'
import type { LangId } from '../lib/languages'
import { canListen } from '../lib/speech'
import { t, type Key } from '../lib/templates'
import type { State } from '../App'

const MIC_TEXT = { idle: 'micLabel', listening: 'listening', thinking: 'thinking', speaking: 'speaking' } as const

const TAPS: [RedFlag | 'other', Key, typeof KeyRound][] = [
  ['asksOtpPin', 'tapOtp', KeyRound],
  ['asksMoneyOrQr', 'tapMoney', IndianRupee],
  ['remoteAppOrLink', 'tapApp', Smartphone],
  ['other', 'tapOther', CircleHelp],
]

type Props = {
  state: State
  fallback: boolean
  onMic: () => void
  onLang: (id: LangId) => void
  onText: (text: string) => void
  onFlag: (flag: RedFlag | 'other') => void
  onYesNo: (yes: boolean) => void
  onReport: () => void
  onSettings: () => void
  onDemo: () => void
}

export default function Home({ state, fallback, onMic, onLang, onText, onFlag, onYesNo, onReport, onSettings, onDemo }: Props) {
  const { lang, mic, reply, heard, voice } = state
  const [draft, setDraft] = useState('')
  const say = (k: Key) => t(k, lang).display

  return (
    <>
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Logo className="size-11" />
          <div>
            <h1 className="text-title leading-none font-extrabold tracking-tight text-primary">Ruko</h1>
            <p className="text-small font-bold text-ink-2">{say('tagline')}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSettings}
          aria-label={say('settings')}
          className="grid size-12 shrink-0 place-items-center rounded-full text-ink-2 transition hover:bg-sunk hover:text-primary"
        >
          <Settings2 className="size-7" aria-hidden="true" />
        </button>
      </header>

      <section className="flex flex-col gap-2">
        {fallback && <p className="text-small font-bold text-primary">{say('otherLang')}</p>}
        <LanguageChip value={lang} onChange={onLang} />
      </section>

      {canListen && <MicButton state={mic} label={say(MIC_TEXT[mic])} onClick={onMic} />}

      <Transcript text={state.interim} />
      <RukoSays lines={reply.map((r) => t(r.key, lang, r.text).display)} />

      {heard && (
        <div className="grid grid-cols-2 gap-3">
          <BigButton onClick={() => onYesNo(true)}>{say('yes')}</BigButton>
          <BigButton variant="quiet" onClick={() => onYesNo(false)}>
            {say('no')}
          </BigButton>
        </div>
      )}

      {fallback && !heard && (
        <section className="flex flex-col gap-3">
          <h2 className="font-bold">{say('tapHint')}</h2>
          <div className="grid grid-cols-2 gap-3">
            {TAPS.map(([flag, key, Icon]) => (
              <button
                key={flag}
                type="button"
                onClick={() => onFlag(flag)}
                className="flex min-h-32 flex-col items-start justify-between gap-3 rounded-3xl border-2 border-line bg-surface p-4 text-left font-bold leading-tight shadow-card transition hover:border-primary/40 active:scale-[0.98]"
              >
                <span className="grid size-11 place-items-center rounded-2xl bg-primary-soft text-primary">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                {say(key)}
              </button>
            ))}
          </div>
        </section>
      )}

      {voice === 'off' && (
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            const text = draft.trim()
            if (!text) return
            onText(text)
            setDraft('')
          }}
        >
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            aria-label={say('typeHere')}
            placeholder={say('typeHere')}
            className="w-full resize-none rounded-3xl border-2 border-line bg-surface p-4 text-body shadow-card transition placeholder:text-ink-2/70 focus:border-primary focus:outline-none"
          />
          <BigButton type="submit">
            {say('send')}
            <SendHorizontal aria-hidden="true" />
          </BigButton>
        </form>
      )}

      <div className="mt-auto flex flex-col gap-2 pt-2">
        <BigButton variant="danger" onClick={onReport}>
          <IndianRupee aria-hidden="true" />
          {say('report')}
        </BigButton>
        <button
          type="button"
          onClick={onDemo}
          className="flex min-h-12 items-center gap-2 self-center rounded-full px-4 text-small font-bold text-primary transition hover:bg-primary-soft"
        >
          <PlayCircle className="size-5" aria-hidden="true" />
          {say('demoLink')}
        </button>
      </div>
    </>
  )
}
