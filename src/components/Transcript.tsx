/** The user's own words, live. Big, centred, announced politely to screen readers. */
export default function Transcript({ text }: { text: string }) {
  return (
    <p aria-live="polite" className="min-h-12 text-center text-title font-bold break-words">
      {text && <>“{text}”</>}
    </p>
  )
}

/** What Ruko just said (also spoken). */
export function RukoSays({ lines, big }: { lines: string[]; big?: boolean }) {
  if (!lines.length) return null
  return (
    <div className={`flex flex-col gap-2 font-bold ${big ? 'text-title' : 'text-body'}`}>
      {lines.map((l, i) => (
        <p key={i}>{l}</p>
      ))}
    </div>
  )
}
