export type LangId = 'hi' | 'hinglish' | 'en' | 'mr'

export type Lang = {
  id: LangId
  label: string // shown on the chip, in its own script
  recognition: string // SpeechRecognition.lang
  voice: string // speechSynthesis voice lang
  fallbackVoice?: string // used when the device has no `voice`
}

// Hinglish is shown in Roman letters, but its templates carry Devanagari speech text,
// because a hi-IN voice reads Roman Hindi badly.
export const LANGS: Record<LangId, Lang> = {
  hi: { id: 'hi', label: 'हिंदी', recognition: 'hi-IN', voice: 'hi-IN' },
  hinglish: { id: 'hinglish', label: 'Hinglish', recognition: 'hi-IN', voice: 'hi-IN' },
  en: { id: 'en', label: 'English', recognition: 'en-IN', voice: 'en-IN' },
  mr: { id: 'mr', label: 'मराठी', recognition: 'mr-IN', voice: 'mr-IN', fallbackVoice: 'hi-IN' },
}

const KEY = 'ruko.lang'

export function loadLang(): LangId {
  try {
    const id = localStorage.getItem(KEY)
    if (id && id in LANGS) return id as LangId
  } catch {} // private mode / blocked storage
  return 'hi'
}

export function saveLang(id: LangId) {
  try {
    localStorage.setItem(KEY, id)
  } catch {}
}
