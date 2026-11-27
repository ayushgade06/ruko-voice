import { LoaderCircle, Mic, Volume2 } from 'lucide-react'

export type MicState = 'idle' | 'listening' | 'thinking' | 'speaking'

const BG: Record<MicState, string> = {
  idle: 'bg-primary',
  listening: 'bg-danger',
  thinking: 'bg-warn',
  speaking: 'bg-primary',
}
const DOT: Record<MicState, string> = { idle: 'bg-primary', listening: 'bg-danger', thinking: 'bg-warn', speaking: 'bg-primary' }

type Props = { state: MicState; label: string; onClick: () => void; compact?: boolean }

/** Three bars that bounce while Ruko listens or speaks. Shows the state, not a fake audio level. */
function Bars({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`flex items-center gap-[3px] ${className}`}>
      {[0, 0.2, 0.4, 0.1].map((d, i) => (
        <span key={i} className="h-5 w-1 origin-center animate-bar rounded-full bg-current" style={{ animationDelay: `${d}s` }} />
      ))}
    </span>
  )
}

/** The circle and its state text are one tap target; the text names the state, not just the colour. */
export default function MicButton({ state, label, onClick, compact }: Props) {
  const icon =
    state === 'thinking' ? (
      <LoaderCircle className="size-[42%] motion-safe:animate-spin" strokeWidth={2.5} />
    ) : state === 'speaking' ? (
      <Volume2 className="size-[42%]" strokeWidth={2.25} />
    ) : (
      <Mic className="size-[42%]" strokeWidth={2.25} />
    )

  const circle = (
    <span className={`relative grid shrink-0 place-items-center ${compact ? 'size-[72px]' : 'size-44'}`}>
      {state === 'listening' && (
        <>
          <span className="absolute inset-0 animate-breathe rounded-full bg-danger/35" />
          <span className="absolute inset-0 animate-breathe rounded-full bg-danger/25 [animation-delay:0.9s]" />
        </>
      )}
      {!compact && state === 'idle' && <span className="absolute -inset-3 rounded-full bg-primary/[0.07]" />}
      <span
        className={`relative grid size-full place-items-center rounded-full text-white shadow-lift transition-colors duration-300 ${BG[state]} bg-[radial-gradient(circle_at_30%_25%,rgb(255_255_255/0.22),transparent_60%)] group-hover:brightness-110 group-active:scale-[0.96]`}
      >
        {icon}
      </span>
    </span>
  )

  if (compact)
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={state === 'thinking'}
        className="group flex w-full items-center gap-4 rounded-3xl border-2 border-line bg-surface p-3 pr-5 text-left shadow-card transition hover:border-primary/30 disabled:cursor-wait"
      >
        {circle}
        <span className="flex min-w-0 flex-1 items-center justify-between gap-3 font-bold">
          {label}
          {(state === 'listening' || state === 'speaking') && <Bars className={state === 'listening' ? 'text-danger' : 'text-primary'} />}
        </span>
      </button>
    )

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={state === 'thinking'}
      className="group flex w-full flex-col items-center gap-5 rounded-[32px] py-4 disabled:cursor-wait"
    >
      {circle}
      <span className="flex items-center gap-2.5 rounded-full bg-surface px-5 py-2 text-center font-bold shadow-card">
        {state === 'listening' || state === 'speaking' ? (
          <Bars className={state === 'listening' ? 'text-danger' : 'text-primary'} />
        ) : (
          <span aria-hidden="true" className={`size-2.5 rounded-full ${DOT[state]}`} />
        )}
        {label}
      </span>
    </button>
  )
}
