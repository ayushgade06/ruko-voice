import { useState } from 'react'
import BigButton from '../components/BigButton'
import LanguageChip from '../components/LanguageChip'
import MicButton from '../components/MicButton'
import Transcript from '../components/Transcript'
import type { LangId } from '../lib/languages'
import { canListen } from '../lib/speech'
import { t } from '../lib/templates'
import type { State } from '../App'

const MIC_TEXT = { idle: 'micLabel', listening: 'listening', thinking: 'thinking', speaking: 'speaking' } as const

type Props = {
  state: State
  onLang: (id: LangId) => void
  onMic: () => void
  onText: (text: string) => void
  onReport: () => void
}

export default function Home({ state, onLang, onMic, onText, onReport }: Props) {
  const { lang, mic, reply, notice, typing } = state
  const [draft, setDraft] = useState('')

  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col gap-6 px-4 py-6">
      <header className="flex flex-col gap-4">
        <div>
          <h1 className="text-title font-black text-primary">Ruko</h1>
          <p className="font-bold">{t('tagline', lang).display}</p>
        </div>
        <LanguageChip value={lang} onChange={onLang} />
      </header>

      {notice && (
        <p role="alert" className="rounded-2xl border-2 border-warn bg-amber-100 p-4 font-bold">
          <span aria-hidden="true">⚠️ </span>
          {t(notice, lang).display}
        </p>
      )}

      {canListen && <MicButton state={mic} label={t(MIC_TEXT[mic], lang).display} onClick={onMic} />}

      <Transcript text={reply ? t(reply.key, lang, reply.text).display : state.interim} />

      {typing && (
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
            aria-label={t('typeHere', lang).display}
            placeholder={t('typeHere', lang).display}
            className="w-full rounded-2xl border-2 border-ink bg-white p-4 text-body focus-visible:outline-4 focus-visible:outline-primary"
          />
          <BigButton type="submit">{t('send', lang).display}</BigButton>
        </form>
      )}

      <BigButton variant="danger" onClick={onReport} className="mt-auto">
        {t('report', lang).display}
      </BigButton>
    </main>
  )
}
