import type { ButtonHTMLAttributes } from 'react'

const VARIANTS = {
  primary: 'bg-primary text-white',
  danger: 'bg-danger text-white',
  light: 'bg-white text-ink', // on red/amber verdict backgrounds
  outline: 'border-4 border-current bg-transparent',
  quiet: 'border-2 border-primary bg-white text-primary',
}
export type Variant = keyof typeof VARIANTS

/** Same look for <button> and <a href> (tel:1930). */
export const bigClass = (variant: Variant = 'primary', extra = '') =>
  `${VARIANTS[variant]} flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl px-5 py-3 text-center text-body font-bold shadow-md active:scale-[0.98] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-50 ${extra}`

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }

export default function BigButton({ variant = 'primary', type = 'button', className = '', ...props }: Props) {
  return <button {...props} type={type} className={bigClass(variant, className)} />
}
