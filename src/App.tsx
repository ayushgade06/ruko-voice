import { useEffect, useReducer, useRef } from 'react'
import type { MicState } from './components/MicButton'
import Shell from './components/Shell'
import { aiField, withAi } from './lib/ai'
import { classify, type Classification, type RedFlag, type ScamType } from './lib/classify'
import { STORIES, type Field, type Story } from './lib/demo'
import { LANGS, loadLang, saveLang, type LangId } from './lib/languages'
import { isSkip, parseAmount, parseApp, parsePhone, parseTime, parseUTR, parseYesNo, type AppName } from './lib/parse'
import { canListen, listen, speak } from './lib/speech'
import { saveComplaint, type Complaint } from './lib/storage'
import { t, valueLine, type Key, type Line } from './lib/templates'
import ComplaintCard from './screens/ComplaintCard'
import DemoPicker from './screens/DemoPicker'
import Home from './screens/Home'
import Question from './screens/Question'
import ReportStep from './screens/ReportStep'
import Settings from './screens/Settings'
import Verdict from './screens/Verdict'

export const FIELDS: Field[] = ['amount', 'time', 'app', 'utr', 'caller']
const ASK: Record<Field, Key> = { amount: 'askAmount', time: 'askTime', app: 'askApp', utr: 'askUtr', caller: 'askCaller' }

export type ReportScreen = { name: 'report'; field: Field; stage: 'ask' | 'confirm' | 'fallback' }
export type Screen =
  | { name: 'home' }
  | { name: 'question'; n: 1 | 2 }
  | { name: 'verdict'; kind: 'fraud' | 'unsure'; scamType: ScamType }
  | ReportScreen
  | { name: 'card'; complaint: Complaint }
  | { name: 'settings' }
  | { name: 'demoPicker' }

export type Draft = { amount?: number; time?: string; app?: AppName; utr?: string | null; caller?: string | null }
type Value = Draft[Field]
/** Something Ruko said; stored as a key so a language switch re-renders it. */
export type Said = { key: Key; text?: string | Line }

export type State = {
  screen: Screen
  lang: LangId
  mic: MicState // listening / thinking live here, orthogonal to the screen
  interim: string // the user's words, live
  reply: Said[] // Ruko's last lines
  voice: 'ok' | 'off' // off = unsupported / denied / no network: tap and type instead
  notice: Key | null // yellow banner
  attempts: number // failures on the current step; 2 => tap fallback
  scamType: ScamType
  ai: boolean // the AI agreed/added to this verdict
  draft: Draft
  pending?: Value // parsed answer awaiting "Sahi hai?"
  heard: string[] | null // low-confidence words awaiting confirmation
  demo: Story | null
}

type Action = { type: 'go'; screen: Screen } | { type: 'set'; patch: Partial<State> } | { type: 'fail' } | { type: 'reset' }

const sameStep = (a: Screen, b: Screen) =>
  a.name === b.name &&
  (a.name !== 'report' || a.field === (b as ReportScreen).field) &&
  (a.name !== 'question' || a.n === (b as { n: number }).n)

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'go':
      return { ...s, screen: a.screen, attempts: sameStep(s.screen, a.screen) ? s.attempts : 0, interim: '', heard: null }
    case 'set':
      return { ...s, ...a.patch }
    case 'fail': {
      const attempts = s.attempts + 1
      const sc = s.screen
      const screen = sc.name === 'report' && sc.stage === 'ask' && attempts >= 2 ? { ...sc, stage: 'fallback' as const } : sc
      return { ...s, attempts, screen }
    }
    case 'reset':
      return { ...init(), lang: s.lang, voice: s.voice, notice: s.notice }
  }
}

const init = (): State => ({
  screen: { name: 'home' },
  lang: loadLang(),
  mic: 'idle',
  interim: '',
  reply: [],
  voice: canListen ? 'ok' : 'off',
  notice: canListen ? null : 'unsupported',
  attempts: 0,
  scamType: 'other',
  ai: false,
  draft: {},
  heard: null,
  demo: null,
})

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const yesNo = (texts: string[]) => texts.map(parseYesNo).find((v) => v !== null) ?? null

function parseField(field: Field, texts: string[]): Value | null {
  for (const x of texts) {
    const v =
      field === 'amount'
        ? parseAmount(x)
        : field === 'time'
          ? (parseTime(x, new Date())?.toISOString() ?? null)
          : field === 'app'
            ? parseApp(x)
            : field === 'utr'
              ? parseUTR(x)
              : parsePhone(x)
    if (v !== null) return v
  }
  return null
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, init)
  // Async voice steps read the latest state from here; `act` keeps it in sync synchronously.
  const S = useRef(state)
  const act = (a: Action) => {
    S.current = reducer(S.current, a)
    dispatch(a)
  }
  const set = (patch: Partial<State>) => act({ type: 'set', patch })
  const turn = useRef(0) // bumped by every new prompt/tap: stale speak/listen continuations bail out
  const micCtrl = useRef<AbortController | null>(null)

  useEffect(() => {
    document.documentElement.lang = LANGS[state.lang].recognition
  }, [state.lang])

  /** Stop talking and listening; whatever was in flight is ignored. */
  function stopAll() {
    turn.current++
    micCtrl.current?.abort()
    window.speechSynthesis?.cancel()
  }

  /** What Ruko says on entering the current step, and whether it then listens. */
  function promptFor(s: State): { lines: Said[]; listen: boolean } {
    const sc = s.screen
    const canHear = s.attempts < 2
    switch (sc.name) {
      case 'home':
        return { lines: s.heard ? [{ key: 'heardCheck', text: s.heard[0] }] : [], listen: canHear }
      case 'question':
        return { lines: [{ key: sc.n === 1 ? 'q1' : 'q2' }], listen: canHear }
      case 'report':
        if (sc.stage === 'confirm') return { lines: [{ key: 'confirmValue', text: valueLine(sc.field, s.pending, s.lang) }], listen: canHear }
        return { lines: [{ key: ASK[sc.field] }], listen: sc.stage === 'ask' }
      case 'verdict':
        return {
          lines: sc.kind === 'fraud' ? [{ key: 'fraudTitle' }, { key: 'fraudLine' }, { key: `reason_${sc.scamType}` }] : [{ key: 'unsureTitle' }, { key: 'unsureLine' }],
          listen: false,
        }
      case 'card':
        return { lines: [{ key: 'cardSpeech' }], listen: false }
      default:
        return { lines: [], listen: false }
    }
  }

  /** Show + speak `lines`, then (optionally) listen for the answer. */
  async function run(lines: Said[], listenAfter: boolean): Promise<void> {
    const id = ++turn.current
    micCtrl.current?.abort()
    set({ reply: lines })
    if (lines.length) {
      set({ mic: 'speaking' })
      const { lang } = S.current
      await speak(lines.map((l) => t(l.key, lang, l.text).speech).join(' '), LANGS[lang])
      if (id !== turn.current) return
    }
    if (listenAfter) return hear(id)
    set({ mic: 'idle' })
  }

  /** One answer from the demo script, the microphone, or nothing (tap/type mode waits for UI input). */
  async function hear(id: number, force = false): Promise<void> {
    const s = S.current
    if (s.demo) {
      set({ mic: 'listening', interim: '' })
      await sleep(1500)
      if (id !== turn.current) return
      const ans = demoAnswer(S.current)
      if (ans === undefined) return set({ mic: 'idle' })
      set({ interim: ans })
      return handle([ans], 'unknown')
    }
    if (!canListen || (s.voice === 'off' && !force)) return set({ mic: 'idle' })
    const ctrl = new AbortController()
    micCtrl.current = ctrl
    set({ mic: 'listening', interim: '' })
    const r = await listen(LANGS[s.lang], (text) => id === turn.current && set({ interim: text }), ctrl.signal)
    if (id !== turn.current) return
    if (r.kind === 'ok') {
      set({ interim: r.transcript, voice: 'ok', notice: null })
      return handle(r.alternatives, r.confidence)
    }
    if (r.kind === 'silence' || r.error === 'no-speech') return fail('noSpeech')
    if (r.error === 'aborted') return set({ mic: 'idle' })
    const notice: Key = r.error === 'network' ? 'network' : 'unsupported'
    set({ voice: 'off', notice })
    return run([{ key: notice }, ...promptFor(S.current).lines], false)
  }

  function demoAnswer(s: State): string | undefined {
    const st = s.demo!
    const sc = s.screen
    if (sc.name === 'home') return s.heard ? st.yes : undefined
    if (sc.name === 'question') return st.answers[sc.n === 1 ? 'q1' : 'q2']
    if (sc.name === 'report') return sc.stage === 'confirm' ? st.yes : st.answers[sc.field]
    return undefined
  }

  /** Every answer lands here: speech, typing, a tap, or the demo script. */
  async function handle(texts: string[], confidence: number | 'unknown'): Promise<void> {
    set({ mic: 'thinking' })
    if (!texts.some((x) => x.trim())) return fail()
    const s = S.current
    const sc = s.screen
    if (sc.name === 'home') {
      if (s.heard) {
        const yn = yesNo(texts)
        if (yn === 'yes') {
          const heard = s.heard
          set({ heard: null, interim: heard[0] })
          return understand(heard)
        }
        if (yn === 'no') {
          set({ heard: null })
          return run([{ key: 'sayAgain' }], true)
        }
        return fail()
      }
      // C1: Chrome is unsure what it heard -> read it back before acting on it.
      if (typeof confidence === 'number' && confidence < 0.6) {
        set({ heard: texts })
        return run(promptFor(S.current).lines, true)
      }
      return understand(texts)
    }
    if (sc.name === 'question') {
      const yn = yesNo(texts)
      if (!yn) return fail()
      if (yn === 'yes') return enter({ name: 'verdict', kind: 'fraud', scamType: s.scamType })
      return sc.n === 1 ? enter({ name: 'question', n: 2 }) : enter({ name: 'verdict', kind: 'unsure', scamType: s.scamType })
    }
    if (sc.name === 'report') return reportInput(sc, texts)
    set({ mic: 'idle' })
  }

  async function understand(texts: string[]) {
    const id = turn.current
    const c = await withAi(classify(texts), texts) // rules instantly; AI (if a key is set) can only add warnings
    if (id !== turn.current) return
    decide(c, c.ai)
  }

  function decide(c: Classification, ai = false) {
    set({ scamType: c.scamType, ai })
    const pre: Said[] = c.callerStillOnLine ? [{ key: 'hangUp' }] : []
    if (c.moneyAlreadySent) return startReport(c.amount, [...pre, { key: 'calm' }])
    if (c.redFlags.length) return enter({ name: 'verdict', kind: 'fraud', scamType: c.scamType }, pre)
    return enter({ name: 'question', n: 1 }, pre)
  }

  function enter(screen: Screen, pre: Said[] = []): Promise<void> {
    act({ type: 'go', screen })
    const p = promptFor(S.current)
    return run([...pre, ...p.lines], p.listen)
  }

  function startReport(amount: number | null, pre: Said[] = []) {
    set({ draft: {}, pending: amount ?? undefined })
    return enter({ name: 'report', field: 'amount', stage: amount !== null ? 'confirm' : 'ask' }, pre)
  }

  async function reportInput(sc: ReportScreen, texts: string[]) {
    const s = S.current
    if (sc.stage === 'confirm') {
      const yn = yesNo(texts)
      if (!yn) return fail()
      if (yn === 'no') return enter({ ...sc, stage: s.attempts >= 2 ? 'fallback' : 'ask' })
      set({ draft: { ...s.draft, [sc.field]: s.pending }, pending: undefined })
      return nextField(sc.field)
    }
    const skippable = sc.field === 'utr' || sc.field === 'caller'
    const skip = () => {
      set({ draft: { ...S.current.draft, [sc.field]: null } })
      return nextField(sc.field, [{ key: 'skipOk' }])
    }
    if (skippable && texts.some((x) => isSkip(x) && x.trim().split(/\s+/).length <= 2)) return skip() // the Skip button / a bare "skip"
    // Claude reads the answer when AI is on; the rules read it when AI is off, fails, or comes back empty.
    const id = turn.current
    const ai = await aiField(sc.field, texts)
    if (id !== turn.current) return
    if (ai === 'skip' || (ai === undefined && skippable && texts.some(isSkip))) return skip()
    const v = (ai ?? parseField(sc.field, texts)) as Value | null
    if (v === null) return fail()
    return reportValue(v)
  }

  function reportValue(v: Value) {
    const sc = S.current.screen
    if (sc.name !== 'report') return
    set({ pending: v })
    return enter({ ...sc, stage: 'confirm' })
  }

  function nextField(field: Field, pre: Said[] = []) {
    const i = FIELDS.indexOf(field)
    if (i < FIELDS.length - 1) return enter({ name: 'report', field: FIELDS[i + 1], stage: 'ask' }, pre)
    const s = S.current
    const d = s.draft
    const complaint: Complaint = {
      id: Date.now().toString(36),
      createdAt: new Date().toISOString(),
      scamType: s.scamType,
      amount: d.amount ?? 0,
      time: d.time ?? new Date().toISOString(),
      app: d.app ?? 'Other',
      utr: d.utr ?? null,
      caller: d.caller ?? null,
    }
    if (!s.demo) saveComplaint(complaint)
    return enter({ name: 'card', complaint }, pre)
  }

  function fail(kind: Key = 'sorry'): Promise<void> {
    act({ type: 'fail' })
    const p = promptFor(S.current)
    return run([{ key: kind }, ...p.lines], p.listen)
  }

  // ----- UI handlers -----

  function onMic() {
    const { mic } = S.current
    if (mic === 'listening') {
      set({ mic: 'thinking' })
      micCtrl.current?.abort() // tap again = "I'm done"; keeps what was heard
      return
    }
    if (mic === 'thinking') return
    stopAll() // C6: tapping while Ruko speaks stops the speech and listens
    hear(turn.current, true)
  }

  function onText(text: string) {
    stopAll()
    set({ interim: text })
    handle([text], 'unknown')
  }

  function onFlag(flag: RedFlag | 'other') {
    stopAll()
    if (flag === 'other') return enter({ name: 'question', n: 1 })
    decide({ scamType: S.current.scamType, redFlags: [flag], moneyAlreadySent: false, callerStillOnLine: false, amount: null })
  }

  function onLang(id: LangId) {
    saveLang(id)
    set({ lang: id, attempts: 0 })
    const sc = S.current.screen
    if (sc.name !== 'question' && sc.name !== 'report') return
    stopAll()
    if (sc.name === 'report' && sc.stage === 'fallback') act({ type: 'go', screen: { ...sc, stage: 'ask' } })
    const p = promptFor(S.current)
    run(p.lines, p.listen)
  }

  function home() {
    stopAll()
    act({ type: 'reset' })
  }

  function onStory(story: Story) {
    stopAll()
    act({ type: 'reset' })
    set({ lang: story.lang, demo: story, interim: story.text })
    handle([story.text], 'unknown')
  }

  const s = state
  const fallback = s.attempts >= 2 || s.voice === 'off'
  const common = { state: s, onMic, onLang, fallback }
  let screen
  switch (s.screen.name) {
    case 'home':
      screen = (
        <Home
          {...common}
          onText={onText}
          onFlag={onFlag}
          onYesNo={(y) => onText(y ? 'haan' : 'nahi')}
          onReport={() => (stopAll(), startReport(null))}
          onSettings={() => (stopAll(), act({ type: 'go', screen: { name: 'settings' } }))}
          onDemo={() => (stopAll(), act({ type: 'go', screen: { name: 'demoPicker' } }))}
        />
      )
      break
    case 'question':
      screen = <Question {...common} onYesNo={(y) => onText(y ? 'haan' : 'nahi')} />
      break
    case 'verdict':
      screen = <Verdict screen={s.screen} lang={s.lang} ai={s.ai} onReport={() => (stopAll(), startReport(null))} onDone={home} />
      break
    case 'report':
      screen = (
        <ReportStep
          {...common}
          screen={s.screen}
          onText={onText}
          onValue={(v) => (stopAll(), reportValue(v))}
          onYesNo={(y) => onText(y ? 'haan' : 'nahi')}
        />
      )
      break
    case 'card':
      screen = <ComplaintCard complaint={s.screen.complaint} lang={s.lang} />
      break
    case 'settings':
      screen = <Settings lang={s.lang} onLang={onLang} />
      break
    case 'demoPicker':
      screen = <DemoPicker lang={s.lang} stories={STORIES} onPick={onStory} />
      break
  }

  const tone = s.screen.name === 'verdict' ? (s.screen.kind === 'fraud' ? 'danger' : 'warn') : 'paper'
  const sc = s.screen
  const stepKey = sc.name === 'report' ? `report-${sc.field}` : sc.name === 'question' ? `question-${sc.n}` : sc.name
  return (
    <Shell lang={s.lang} tone={tone} notice={s.notice} stepKey={stepKey} onStartOver={s.screen.name === 'home' ? undefined : home}>
      {screen}
    </Shell>
  )
}
