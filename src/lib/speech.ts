import type { Lang } from './languages'

// TS's DOM lib ships the event types but not SpeechRecognition itself.
interface Recognition extends EventTarget {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  onresult: ((e: SpeechRecognitionEvent) => void) | null
  onerror: ((e: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
type RecognitionCtor = new () => Recognition
declare global {
  interface Window {
    SpeechRecognition?: RecognitionCtor
    webkitSpeechRecognition?: RecognitionCtor
  }
}

export type ListenError = 'unsupported' | 'denied' | 'no-speech' | 'network' | 'aborted'
export type ListenResult =
  | { kind: 'ok'; transcript: string; alternatives: string[]; confidence: number | 'unknown' }
  | { kind: 'silence' }
  | { kind: 'error'; error: ListenError }

const SILENCE_MS = 7000

export const canListen = typeof window !== 'undefined' && !!(window.SpeechRecognition ?? window.webkitSpeechRecognition)

const ERRORS: Record<string, ListenError> = {
  'not-allowed': 'denied',
  'service-not-allowed': 'denied',
  'audio-capture': 'denied', // no usable mic
  'language-not-supported': 'unsupported',
  network: 'network',
  'no-speech': 'no-speech',
}

let active: Recognition | null = null

const clean = (s: string) => s.replace(/\s+/g, ' ').trim()

/** Listens once. Ends on its own when speech ends, after 7s of nothing, or when `signal` aborts (keeps what was heard). */
export function listen(lang: Lang, onInterim: (text: string) => void, signal?: AbortSignal): Promise<ListenResult> {
  const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition
  if (!SR) return Promise.resolve({ kind: 'error', error: 'unsupported' })
  window.speechSynthesis?.cancel() // never listen while speaking: the mic would hear the app
  active?.abort()

  return new Promise((resolve) => {
    const rec = new SR()
    active = rec
    rec.lang = lang.recognition
    rec.interimResults = true
    rec.maxAlternatives = 3
    rec.continuous = false // Chrome ends the session when the speaker pauses

    let finals: SpeechRecognitionResult[] = []
    let interim = ''
    let error: ListenError | null = null
    let silent = false
    let timer = 0
    const arm = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => {
        silent = true
        rec.stop()
      }, SILENCE_MS)
    }
    const stop = () => rec.stop()

    rec.onresult = (e) => {
      arm()
      const all = Array.from(e.results) // cumulative for the whole session
      finals = all.filter((r) => r.isFinal)
      interim = all.filter((r) => !r.isFinal).map((r) => r[0].transcript).join(' ')
      onInterim(clean(finals.map((r) => r[0].transcript).join(' ') + ' ' + interim))
    }
    rec.onerror = (e) => {
      error = ERRORS[e.error] ?? 'aborted'
    }
    rec.onend = () => {
      clearTimeout(timer)
      signal?.removeEventListener('abort', stop)
      if (active === rec) active = null

      // Alternative k = each final segment's k-th guess (or its best guess) joined.
      const alternatives = [...new Set([0, 1, 2].map((k) => clean(finals.map((r) => (r[k] ?? r[0]).transcript).join(' '))))].filter(Boolean)
      const transcript = alternatives[0] || clean(interim)
      // Chrome (esp. Android) often reports 0: that means "not measured", not "low".
      const c = finals.length ? Math.min(...finals.map((r) => r[0].confidence)) : 0
      if (transcript)
        resolve({ kind: 'ok', transcript, alternatives: alternatives.length ? alternatives : [transcript], confidence: c > 0 ? c : 'unknown' })
      else if (silent) resolve({ kind: 'silence' })
      else if (error) resolve({ kind: 'error', error })
      else resolve({ kind: 'error', error: signal?.aborted ? 'aborted' : 'no-speech' })
    }

    signal?.addEventListener('abort', stop)
    try {
      rec.start()
      arm()
    } catch {
      if (active === rec) active = null
      resolve({ kind: 'error', error: 'aborted' })
    }
  })
}

function voices(): Promise<SpeechSynthesisVoice[]> {
  const now = speechSynthesis.getVoices()
  if (now.length) return Promise.resolve(now)
  return new Promise((resolve) => {
    const done = () => resolve(speechSynthesis.getVoices())
    speechSynthesis.addEventListener('voiceschanged', done, { once: true })
    setTimeout(done, 1500) // some browsers never fire voiceschanged
  })
}

const norm = (code: string) => code.replace('_', '-').toLowerCase()

/** Exact locale first (hi-IN), then same language (hi-*); prefer the natural-sounding cloud voices. */
function bestVoice(all: SpeechSynthesisVoice[], code: string) {
  const want = norm(code)
  const base = want.split('-')[0]
  const exact = all.filter((v) => norm(v.lang) === want)
  const pool = exact.length ? exact : all.filter((v) => norm(v.lang).split('-')[0] === base)
  return pool.find((v) => /natural|google/i.test(v.name)) ?? pool[0]
}

let utterance: SpeechSynthesisUtterance | null = null // held so Chrome can't GC it before `onend` fires

/** Speaks and resolves when done (or interrupted). Closes any open mic first. */
export async function speak(text: string, lang: Lang): Promise<void> {
  if (!('speechSynthesis' in window)) return
  active?.abort()
  const all = await voices()
  const voice = bestVoice(all, lang.voice) ?? (lang.fallbackVoice ? bestVoice(all, lang.fallbackVoice) : undefined)

  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = voice?.lang ?? lang.voice
    if (voice) u.voice = voice
    u.rate = 0.9
    u.onend = u.onerror = () => resolve()
    utterance = u
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
  })
}
