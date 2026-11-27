import BigButton from '../components/BigButton'
import LanguageChip from '../components/LanguageChip'
import MicButton from '../components/MicButton'
import Transcript, { RukoSays } from '../components/Transcript'
import type { LangId } from '../lib/languages'
import { canListen } from '../lib/speech'
import { t } from '../lib/templates'
import type { State } from '../App'

export const MIC_ANSWER = { idle: 'micAnswer', listening: 'listening', thinking: 'thinking', speaking: 'speaking' } as const

type Props = { state: State; fallback: boolean; onMic: () => void; onLang: (id: LangId) => void; onYesNo: (yes: boolean) => void }

/** Yes/no step. Haan and Nahi are always on screen, whatever the mic is doing. */
export default function Question({ state, fallback, onMic, onLang, onYesNo }: Props) {
  const { lang, mic, reply } = state
  return (
    <>
      <RukoSays big lines={reply.map((r) => t(r.key, lang, r.text).display)} />
      {canListen && <MicButton compact state={mic} label={t(MIC_ANSWER[mic], lang).display} onClick={onMic} />}
      <Transcript text={state.interim} />
      <div className="mt-auto grid grid-cols-2 gap-3">
        <BigButton onClick={() => onYesNo(true)}>{t('yes', lang).display}</BigButton>
        <BigButton variant="quiet" onClick={() => onYesNo(false)}>
          {t('no', lang).display}
        </BigButton>
      </div>
      {fallback && (
        <section className="flex flex-col gap-2">
          <p className="font-bold text-primary">{t('otherLang', lang).display}</p>
          <LanguageChip value={lang} onChange={onLang} />
        </section>
      )}
    </>
  )
}
