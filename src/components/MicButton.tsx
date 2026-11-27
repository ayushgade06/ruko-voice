export type MicState = 'idle' | 'listening' | 'thinking' | 'speaking'

const BG: Record<MicState, string> = { idle: 'bg-primary', listening: 'bg-danger', thinking: 'bg-warn', speaking: 'bg-primary' }

const MIC = 'M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z'
const SPEAKER =
  'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z'

type Props = { state: MicState; label: string; onClick: () => void }

/** The whole block (circle + state text) is one tap target; the text names the state, not just the colour. */
export default function MicButton({ state, label, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={state === 'thinking'}
      className="flex w-full flex-col items-center gap-4 rounded-3xl py-2 focus-visible:outline-4 focus-visible:outline-ink disabled:cursor-wait"
    >
      <span className="relative grid size-44 place-items-center">
        {state === 'listening' && <span className="absolute inset-0 rounded-full bg-danger/40 motion-safe:animate-ping" />}
        <span className={`relative grid size-44 place-items-center rounded-full text-white shadow-xl ring-8 ring-white ${BG[state]}`}>
          {state === 'thinking' ? (
            <span className="size-16 rounded-full border-8 border-white/40 border-t-white motion-safe:animate-spin" />
          ) : (
            <svg viewBox="0 0 24 24" className="size-20" fill="currentColor" aria-hidden="true">
              <path d={state === 'speaking' ? SPEAKER : MIC} />
            </svg>
          )}
        </span>
      </span>
      <span className="text-center text-body font-bold">{label}</span>
    </button>
  )
}
