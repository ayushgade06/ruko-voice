export default function Transcript({ text }: { text: string }) {
  return (
    <p aria-live="polite" className="min-h-24 text-center text-title font-bold break-words">
      {text}
    </p>
  )
}
