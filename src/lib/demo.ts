// Three scripted stories so judges can watch the whole flow without a microphone.
// They run the exact same pipeline; only the "listening" step is replaced by these answers.
import type { LangId } from './languages'
import type { Key } from './templates'

export type Field = 'amount' | 'time' | 'app' | 'utr' | 'caller'

export type Story = {
  id: 1 | 2 | 3
  title: Key
  lang: LangId
  text: string // what the user "says" on Home
  yes: string // how this speaker says yes
  answers: Partial<Record<Field | 'q1' | 'q2', string>>
}

export const STORIES: Story[] = [
  {
    id: 1,
    title: 'demo1',
    lang: 'hi',
    text: 'Ek aadmi bol raha hai main SBI se hoon, aapka KYC band ho jayega, OTP batao.',
    yes: 'haan',
    answers: {},
  },
  {
    id: 2,
    title: 'demo2',
    lang: 'hinglish',
    text: 'Video call pe ek police wala bol raha hai mere Aadhaar pe drugs ka parcel mila hai, kisi ko mat batana warna arrest.',
    yes: 'haan',
    answers: {},
  },
  {
    id: 3,
    title: 'demo3',
    lang: 'mr',
    text: 'Mala light bill cha call aala, vij kapli jail mhanun mi pandhra hajar pathavle.',
    yes: 'ho',
    answers: { time: 'daha minita purvi', app: 'PhonePe', utr: '412345678901', caller: '9876543210' },
  },
]
