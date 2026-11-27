import type { ButtonHTMLAttributes } from 'react'

const VARIANTS = {
  primary: 'bg-primary text-white shadow-lift hover:bg-primary-2',
  danger: 'bg-danger text-white shadow-lift hover:bg-danger-2',
  light: 'bg-white text-ink shadow-lift hover:bg-white/90', // on red/amber verdict backgrounds
  outline: 'border-2 border-current/60 bg-transparent hover:bg-white/10',
  quiet: 'border-2 border-line bg-surface text-primary hover:border-primary/40 hover:bg-primary-soft/40',
}
export type Variant = keyof typeof VARIANTS

/** Same look for <button> and <a href> (tel:1930). */
export const bigClass = (variant: Variant = 'primary', extra = '') =>
  `${VARIANTS[variant]} flex min-h-16 w-full items-center justify-center gap-2.5 rounded-[18px] px-5 py-3 text-center text-body leading-tight font-bold transition duration-150 ease-out select-none active:scale-[0.98] disabled:opacity-50 [&_svg]:size-6 [&_svg]:shrink-0 ${extra}`

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }

export default function BigButton({ variant = 'primary', type = 'button', className = '', ...props }: Props) {
  return <button {...props} type={type} className={bigClass(variant, className)} />
}
