// Optional second opinion from Claude via /api/analyze. Rules always run first and are the floor:
// the AI can add red flags or name a scam type the rules missed, but can never remove a warning.
import type { Classification } from './classify'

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
