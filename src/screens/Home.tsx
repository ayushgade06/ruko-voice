import { useState } from 'react'
import BigButton from '../components/BigButton'
import LanguageChip from '../components/LanguageChip'
import MicButton from '../components/MicButton'
import Transcript, { RukoSays } from '../components/Transcript'
import type { RedFlag } from '../lib/classify'
import type { LangId } from '../lib/languages'
import { canListen } from '../lib/speech'
import { t, type Key } from '../lib/templates'
import type { State } from '../App'

const MIC_TEXT = { idle: 'micLabel', listening: 'listening', thinking: 'thinking', speaking: 'speaking' } as const

const TAPS: [RedFlag | 'other', Key, string][] = [
  ['asksOtpPin', 'tapOtp', '🔢'],
  ['asksMoneyOrQr', 'tapMoney', '💸'],
  ['remoteAppOrLink', 'tapApp', '📱'],
  ['other', 'tapOther', '❓'],
]

const GEAR =
  'M19.14 12.94a7.07 7.07 0 0 0 0-1.88l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.03 7.03 0 0 0-1.63-.94l-.36-2.54a.5.5 0 0 0-.5-.42h-3.84a.5.5 0 0 0-.5.42l-.36 2.54c-.59.24-1.13.56-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.65 8.84a.5.5 0 0 0 .12.64l2.03 1.58a7.07 7.07 0 0 0 0 1.88l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.3.6.22l2.39-.96c.5.38 1.04.7 1.63.94l.36 2.54c.05.24.26.42.5.42h3.84c.25 0 .45-.18.5-.42l.36-2.54c.59-.24 1.13-.56 1.63-.94l2.39.96c.22.08.48 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58zM12 15.6a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2z'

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
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-title font-black text-primary">Ruko</h1>
          <p className="font-bold">{say('tagline')}</p>
        </div>
        <button
          type="button"
          onClick={onSettings}
          aria-label={say('settings')}
          className="grid size-14 shrink-0 place-items-center rounded-full border-2 border-primary bg-white text-primary focus-visible:outline-4 focus-visible:outline-ink"
        >
          <svg viewBox="0 0 24 24" className="size-8" fill="currentColor" aria-hidden="true">
            <path d={GEAR} />
          </svg>
        </button>
      </header>

      {fallback && <p className="font-bold text-primary">{say('otherLang')}</p>}
      <LanguageChip value={lang} onChange={onLang} />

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
          <p className="font-bold">{say('tapHint')}</p>
          <div className="grid grid-cols-2 gap-3">
            {TAPS.map(([flag, key, icon]) => (
              <button
                key={flag}
                type="button"
                onClick={() => onFlag(flag)}
                className="flex min-h-28 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-primary bg-white p-3 text-center font-bold text-primary shadow focus-visible:outline-4 focus-visible:outline-ink"
              >
                <span aria-hidden="true" className="text-4xl">
                  {icon}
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
            className="w-full rounded-2xl border-2 border-ink bg-white p-4 text-body focus-visible:outline-4 focus-visible:outline-primary"
          />
          <BigButton type="submit">{say('send')}</BigButton>
        </form>
      )}

      <div className="mt-auto flex flex-col gap-3">
        <BigButton variant="danger" onClick={onReport}>
          {say('report')}
        </BigButton>
        <button type="button" onClick={onDemo} className="min-h-12 self-center font-bold text-primary underline underline-offset-4">
          ▶ {say('demoLink')}
        </button>
      </div>
    </>
  )
}
