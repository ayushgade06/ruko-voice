import type { ButtonHTMLAttributes } from 'react'

const COLORS = { primary: 'bg-primary', danger: 'bg-danger' }

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof COLORS }

export default function BigButton({ variant = 'primary', type = 'button', className = '', ...props }: Props) {
  return (
    <button
      {...props}
      type={type}
      className={`${COLORS[variant]} min-h-16 w-full rounded-2xl px-5 py-3 text-body font-bold text-white shadow-md active:scale-[0.98] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-50 ${className}`}
    />
  )
}
