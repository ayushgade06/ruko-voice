import { useEffect, useReducer, useRef } from 'react'
import type { MicState } from './components/MicButton'
import { LANGS, loadLang, saveLang, type LangId } from './lib/languages'
import { canListen, listen, speak } from './lib/speech'
import { t, type Key } from './lib/templates'
import Home from './screens/Home'

export type State = {
  screen: 'home' // steps 2-3 add 'verdict' | 'report' | 'card'
  lang: LangId
  mic: MicState
  interim: string // live words while listening
  reply: { key: Key; text?: string } | null // Ruko's last line; stored as a key so a language switch re-renders it
  notice: Key | null // yellow banner
  typing: boolean // text box fallback
}

type Action =
  | { type: 'lang'; lang: LangId }
  | { type: 'listen' }
  | { type: 'interim'; text: string }
  | { type: 'think' }
  | { type: 'reply'; key: Key; text?: string }
  | { type: 'speaking' }
  | { type: 'idle' }
  | { type: 'fallback'; notice: Key }

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'lang':
      return { ...s, lang: a.lang }
    case 'listen':
      return { ...s, mic: 'listening', interim: '', reply: null }
    case 'interim':
      return { ...s, interim: a.text }
    case 'think':
      return { ...s, mic: 'thinking' }
    case 'reply':
      return { ...s, reply: { key: a.key, text: a.text } }
    case 'speaking':
      return { ...s, mic: 'speaking' }
    case 'idle':
      return { ...s, mic: 'idle' }
    case 'fallback':
      return { ...s, notice: a.notice, typing: true }
  }
}

const init = (): State => ({
  screen: 'home',
  lang: loadLang(),
  mic: 'idle',
  interim: '',
  reply: null,
  notice: canListen ? null : 'unsupported',
  typing: !canListen,
})

export default function App() {
  const [state, dispatch] = useReducer(reducer, undefined, init)
  const { lang, mic } = state
  const turn = useRef(0) // bumps on every new speak/listen so a stale `speak` can't flip the mic back to idle
  const stopMic = useRef<AbortController | null>(null)

  useEffect(() => {
    document.documentElement.lang = LANGS[lang].recognition
  }, [lang])

  async function voice(key: Key, text = '') {
    const id = ++turn.current
    dispatch({ type: 'speaking' })
    await speak(t(key, lang, text).speech, LANGS[lang])
    if (id === turn.current) dispatch({ type: 'idle' })
  }

  function reply(key: Key, text?: string) {
    dispatch({ type: 'reply', key, text })
    return voice(key, text)
  }

  // Spoken and typed text both land here.
  function onText(text: string) {
    return reply('echo', text)
  }

  async function onMic() {
    if (mic === 'listening') {
      dispatch({ type: 'think' })
      stopMic.current?.abort() // tap again = "I'm done", keeps what was heard
      return
    }
    ++turn.current
    const ctrl = (stopMic.current = new AbortController())
    dispatch({ type: 'listen' })
    const r = await listen(LANGS[lang], (text) => dispatch({ type: 'interim', text }), ctrl.signal)
    if (r.kind === 'ok') return onText(r.transcript)
    if (r.kind === 'silence' || r.error === 'no-speech') return reply('noSpeech')
    if (r.error === 'aborted') return dispatch({ type: 'idle' })
    const notice = r.error === 'network' ? 'network' : 'unsupported'
    dispatch({ type: 'fallback', notice })
    return voice(notice)
  }

  function onLang(id: LangId) {
    saveLang(id)
    dispatch({ type: 'lang', lang: id })
  }

  switch (state.screen) {
    case 'home':
      return <Home state={state} onLang={onLang} onMic={onMic} onText={onText} onReport={() => reply('comingSoon')} />
  }
}
