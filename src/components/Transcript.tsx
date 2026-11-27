/** The user's own words, live: a speech bubble, announced politely to screen readers. */
export default function Transcript({ text }: { text: string }) {
  return (
    <div aria-live="polite" className="flex min-h-2 justify-end">
      {text && (
        <p className="max-w-[92%] animate-enter rounded-3xl rounded-br-md bg-primary-soft px-5 py-3 break-words text-primary">
          “{text}”
        </p>
      )}
    </div>
  )
}

/** What Ruko just said (also spoken). The last line is the question; earlier lines lead into it. */
export function RukoSays({ lines, big }: { lines: string[]; big?: boolean }) {
  if (!lines.length) return null
  const lead = lines.slice(0, -1)
  const last = lines[lines.length - 1]
  return (
    <div key={lines.join('|')} className="flex animate-enter flex-col gap-2">
      {lead.map((l, i) => (
        <p key={i} className="font-bold text-ink-2">
          {l}
        </p>
      ))}
      <p className={big ? 'text-title font-extrabold tracking-tight text-balance' : 'font-bold'}>{last}</p>
    </div>
  )
}
