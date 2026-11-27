// Everything stays in this browser: complaints and one family contact. No server, no account.
import type { ScamType } from './classify'
import type { AppName } from './parse'

export type Complaint = {
  id: string
  createdAt: string // ISO
  scamType: ScamType
  amount: number
  time: string // ISO, when the money went
  app: AppName
  utr: string | null // null = not provided
  caller: string | null
}
export type Family = { name: string; phone: string }

const COMPLAINTS = 'ruko.complaints'
const FAMILY = 'ruko.family'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback // private mode, blocked storage, or corrupt JSON
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

export const loadComplaints = (): Complaint[] => {
  const list = read<unknown>(COMPLAINTS, [])
  return Array.isArray(list) ? (list as Complaint[]) : []
}
// ponytail: keeps the newest 50; a phone's localStorage is ~5 MB, each complaint ~400 bytes.
export const saveComplaint = (c: Complaint) => write(COMPLAINTS, [c, ...loadComplaints()].slice(0, 50))
export const clearComplaints = () => write(COMPLAINTS, [])

export const loadFamily = (): Family | null => read<Family | null>(FAMILY, null)
export const saveFamily = (f: Family) => write(FAMILY, f)

/** Clipboard API first; textarea fallback for older WebViews. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}
