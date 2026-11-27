// Optional second opinion from Claude via /api/analyze. Rules always run first and are the floor:
// the AI can add red flags or name a scam type the rules missed, but can never remove a warning.
import type { Classification } from './classify'
import { parsePhone, parseUTR, type AppName } from './parse'

const TIMEOUT_MS = 8000

let enabled: Promise<boolean> | null = null
/** True when the server has a key. Cached; false on static hosting (no /api) or any error. */
export function aiAvailable(): Promise<boolean> {
  enabled ??= fetch('/api/analyze')
    .then((r) => (r.ok ? r.json() : { enabled: false }))
    .then((b: { enabled?: boolean }) => !!b.enabled)
    .catch(() => false)
  return enabled
}

/** Rules result, upgraded by the AI when it answers in time. `ai` says whether it did. */
export async function withAi(rules: Classification, texts: string[]): Promise<Classification & { ai: boolean }> {
  if (!(await aiAvailable())) return { ...rules, ai: false }
  try {
    const r = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ texts: texts.slice(0, 3) }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!r.ok) return { ...rules, ai: false }
    return { ...merge(rules, (await r.json()) as Classification), ai: true }
  } catch {
    return { ...rules, ai: false }
  }
}

export function merge(rules: Classification, ai: Classification): Classification {
  return {
    scamType: rules.scamType !== 'other' ? rules.scamType : ai.scamType,
    redFlags: [...new Set([...rules.redFlags, ...ai.redFlags])],
    moneyAlreadySent: rules.moneyAlreadySent || ai.moneyAlreadySent,
    callerStillOnLine: rules.callerStillOnLine || ai.callerStillOnLine,
    amount: rules.amount ?? (ai.amount && ai.amount >= 10 ? ai.amount : null),
  }
}

// ---------- report answers ----------

type Field = 'amount' | 'time' | 'app' | 'utr' | 'caller'
export type FieldValue = number | string // amount, or ISO time / app / UTR / phone
type RawAnswer = { understood?: boolean; skip?: boolean } & Partial<Record<Field, unknown>>
const APP_NAMES: AppName[] = ['PhonePe', 'Google Pay', 'Paytm', 'BHIM', 'Bank app', 'Other']

const pad = (n: number) => String(n).padStart(2, '0')
/** Local wall-clock time for the model, e.g. "2026-11-27T15:04 (Friday)". */
export const localNow = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())} (${d.toLocaleDateString('en-IN', { weekday: 'long' })})`

/**
 * The model's answer, checked like any user input: a 12-digit UTR, a 10-digit mobile, a known app,
 * a positive amount, a real time that is not in the future. Anything else counts as not understood.
 */
export function checkAnswer(field: Field, a: RawAnswer, now: Date): FieldValue | 'skip' | null {
  if (a.skip && (field === 'utr' || field === 'caller')) return 'skip'
  if (!a.understood) return null
  const v = a[field]
  switch (field) {
    case 'amount':
      return typeof v === 'number' && Number.isFinite(v) && v > 0 && v < 1e10 ? Math.round(v * 100) / 100 : null
    case 'time': {
      if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return null
      const d = new Date(v) // no zone suffix -> local time, as asked
      const ok = !isNaN(d.getTime()) && d.getTime() <= now.getTime() + 5 * 60_000 && now.getTime() - d.getTime() < 366 * 86_400_000
      return ok ? d.toISOString() : null
    }
    case 'app':
      return APP_NAMES.includes(v as AppName) ? (v as AppName) : null
    case 'utr':
      return typeof v === 'string' ? parseUTR(v) : null
    case 'caller':
      return typeof v === 'string' ? parsePhone(v) : null
  }
}

/** Claude's reading of one report answer. `undefined` = AI off or failed (use the rules); null = it didn't understand. */
export async function aiField(field: Field, texts: string[]): Promise<FieldValue | 'skip' | null | undefined> {
  if (!(await aiAvailable())) return undefined
  const now = new Date()
  try {
    const r = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ texts: texts.slice(0, 3), field, now: localNow(now) }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!r.ok) return undefined
    return checkAnswer(field, (await r.json()) as RawAnswer, now)
  } catch {
    return undefined
  }
}
