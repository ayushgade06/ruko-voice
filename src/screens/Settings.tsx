import { Check, Copy, History, Languages, ShieldCheck, Trash2, UsersRound } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import BigButton from '../components/BigButton'
import LanguageChip from '../components/LanguageChip'
import { aiAvailable } from '../lib/ai'
import type { LangId } from '../lib/languages'
import { parsePhone } from '../lib/parse'
import { clearComplaints, copyText, loadComplaints, loadFamily, saveFamily } from '../lib/storage'
import { inr, fmtTime, summary, t, type Key } from '../lib/templates'

function Group({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-center gap-2 text-small font-bold text-ink-2 [&_svg]:size-5">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  )
}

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

  const field =
    'min-h-14 w-full rounded-2xl border-2 border-line bg-paper px-4 text-body transition focus:border-primary focus:bg-surface focus:outline-none aria-invalid:border-danger'

  return (
    <>
      <h1 className="text-title font-extrabold tracking-tight">{say('settings')}</h1>

      <Group icon={<Languages aria-hidden="true" />} title={say('language')}>
        <LanguageChip value={lang} onChange={onLang} />
      </Group>

      <Group icon={<UsersRound aria-hidden="true" />} title={say('family')}>
        <form
          className="flex flex-col gap-4 rounded-3xl bg-surface p-4 shadow-card ring-1 ring-line"
          onSubmit={(e) => {
            e.preventDefault()
            const p = parsePhone(phone)
            if (!p || p.length !== 10) return setStatus('invalid')
            saveFamily({ name: name.trim(), phone: p })
            setPhone(p)
            setStatus('saved')
          }}
        >
          <label className="flex flex-col gap-1.5">
            <span className="text-small font-bold">{say('familyName')}</span>
            <input className={field} value={name} onChange={(e) => (setName(e.target.value), setStatus(''))} autoComplete="off" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-small font-bold">{say('familyPhone')}</span>
            <input
              className={`${field} tabular-nums`}
              value={phone}
              onChange={(e) => (setPhone(e.target.value), setStatus(''))}
              inputMode="numeric"
              autoComplete="off"
              aria-invalid={status === 'invalid'}
            />
          </label>
          {status === 'invalid' && (
            <p role="alert" className="text-small font-bold text-danger">
              {say('phoneInvalid')}
            </p>
          )}
          <BigButton type="submit" variant={status === 'saved' ? 'quiet' : 'primary'}>
            {status === 'saved' && <Check className="animate-pop" aria-hidden="true" />}
            {say(status === 'saved' ? 'saved' : 'save')}
          </BigButton>
          <p role="status" className="sr-only">
            {status === 'saved' ? say('saved') : ''}
          </p>
        </form>
      </Group>

      <Group icon={<History aria-hidden="true" />} title={say('history')}>
        {list.length === 0 ? (
          <p className="rounded-3xl border-2 border-dashed border-line p-5 text-center text-ink-2">{say('noHistory')}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-3xl bg-surface shadow-card ring-1 ring-line">
            {list.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="font-bold">
                    <span className="tabular-nums">{inr(c.amount)}</span> · {say(`scam_${c.scamType}`)}
                  </p>
                  <p className="text-small text-ink-2">{fmtTime(c.time, lang)}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => (await copyText(summary(c))) && setCopiedId(c.id)}
                  className={`flex min-h-12 shrink-0 items-center gap-1.5 rounded-xl border-2 px-3 text-small font-bold transition ${
                    copiedId === c.id ? 'border-primary bg-primary text-white' : 'border-line text-primary hover:border-primary/40'
                  }`}
                >
                  {copiedId === c.id ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                  {copiedId === c.id ? say('copied') : say('copyBtn')}
                </button>
              </li>
            ))}
          </ul>
        )}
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
            <Trash2 aria-hidden="true" />
            {say(confirming ? 'clearConfirm' : 'clearAll')}
          </BigButton>
        )}
      </Group>

      <Group icon={<ShieldCheck aria-hidden="true" />} title={say('aiStatus')}>
        <p className="flex items-center gap-3 rounded-3xl bg-surface p-4 font-bold shadow-card ring-1 ring-line">
          <span aria-hidden="true" className={`size-3 shrink-0 rounded-full ${ai === null ? 'animate-pulse bg-line' : ai ? 'bg-primary' : 'bg-ink-2/40'}`} />
          {ai === null ? '…' : say(ai ? 'aiOn' : 'aiOff')}
        </p>
      </Group>
    </>
  )
}
