import { useEffect, useState } from 'react'
import BigButton from '../components/BigButton'
import LanguageChip from '../components/LanguageChip'
import { aiAvailable } from '../lib/ai'
import type { LangId } from '../lib/languages'
import { parsePhone } from '../lib/parse'
import { clearComplaints, copyText, loadComplaints, loadFamily, saveFamily } from '../lib/storage'
import { inr, fmtTime, summary, t, type Key } from '../lib/templates'

export default function Settings({ lang, onLang }: { lang: LangId; onLang: (id: LangId) => void }) {
  const say = (k: Key) => t(k, lang).display
  const saved = loadFamily()
  const [name, setName] = useState(saved?.name ?? '')
  const [phone, setPhone] = useState(saved?.phone ?? '')
  const [status, setStatus] = useState<'' | 'saved' | 'invalid'>('')
  const [list, setList] = useState(loadComplaints)
  const [confirming, setConfirming] = useState(false)
  const [copiedId, setCopiedId] = useState('')
  const [ai, setAi] = useState<boolean | null>(null)

  useEffect(() => {
    aiAvailable().then(setAi)
  }, [])

  const field = 'min-h-14 w-full rounded-2xl border-2 border-ink bg-white px-4 text-body focus-visible:outline-4 focus-visible:outline-primary'

  return (
    <>
      <h1 className="text-title font-black text-primary">{say('settings')}</h1>

      <section className="flex flex-col gap-2">
        <h2 className="font-bold">{say('language')}</h2>
        <LanguageChip value={lang} onChange={onLang} />
      </section>

      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          const p = parsePhone(phone)
          if (!p || p.length !== 10) return setStatus('invalid')
          saveFamily({ name: name.trim(), phone: p })
          setPhone(p)
          setStatus('saved')
        }}
      >
        <h2 className="font-bold">{say('family')}</h2>
        <label className="flex flex-col gap-1">
          <span className="text-base font-bold">{say('familyName')}</span>
          <input className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-base font-bold">{say('familyPhone')}</span>
          <input
            className={field}
            value={phone}
            onChange={(e) => (setPhone(e.target.value), setStatus(''))}
            inputMode="numeric"
            autoComplete="off"
            aria-invalid={status === 'invalid'}
          />
        </label>
        {status === 'invalid' && (
          <p role="alert" className="font-bold text-danger">
            {say('phoneInvalid')}
          </p>
        )}
        {status === 'saved' && <p role="status" className="font-bold text-primary">✓ {say('saved')}</p>}
        <BigButton type="submit">{say('save')}</BigButton>
      </form>

      <section className="flex flex-col gap-3">
        <h2 className="font-bold">{say('history')}</h2>
        {list.length === 0 && <p>{say('noHistory')}</p>}
        {list.map((c) => (
          <div key={c.id} className="flex items-center justify-between gap-3 rounded-2xl border-2 border-ink/20 bg-white p-3">
            <div>
              <p className="font-bold">
                {inr(c.amount)} · {say(`scam_${c.scamType}`)}
              </p>
              <p className="text-base text-ink/70">{fmtTime(c.time, lang)}</p>
            </div>
            <button
              type="button"
              onClick={async () => (await copyText(summary(c))) && setCopiedId(c.id)}
              className="min-h-12 shrink-0 rounded-xl border-2 border-primary px-4 font-bold text-primary"
            >
              {copiedId === c.id ? '✓' : say('copyBtn')}
            </button>
          </div>
        ))}
        {list.length > 0 && (
          <BigButton
            variant={confirming ? 'danger' : 'quiet'}
            onClick={() => {
              if (!confirming) return setConfirming(true)
              clearComplaints()
              setList([])
              setConfirming(false)
            }}
          >
            {say(confirming ? 'clearConfirm' : 'clearAll')}
          </BigButton>
        )}
      </section>

      <section className="flex flex-col gap-1">
        <h2 className="font-bold">{say('aiStatus')}</h2>
        <p>{ai === null ? '…' : say(ai ? 'aiOn' : 'aiOff')}</p>
      </section>
    </>
  )
}
