import { describe, expect, test } from 'vitest'
import { checkAnswer, localNow } from '../ai'

const now = new Date('2026-11-27T12:00:00')
const ok = { understood: true, skip: false }

describe('checkAnswer: model output is validated like user input', () => {
  test('amount', () => expect(checkAnswer('amount', { ...ok, amount: 15000 }, now)).toBe(15000))
  test('amount must be positive', () => expect(checkAnswer('amount', { ...ok, amount: -5 }, now)).toBeNull())
  test('local time -> ISO', () =>
    expect(checkAnswer('time', { ...ok, time: '2026-11-26T17:00' }, now)).toBe(new Date('2026-11-26T17:00').toISOString()))
  test('time in the future is rejected', () => expect(checkAnswer('time', { ...ok, time: '2026-11-28T10:00' }, now)).toBeNull())
  test('malformed time is rejected', () => expect(checkAnswer('time', { ...ok, time: 'kal shaam' }, now)).toBeNull())
  test('app must be a known value', () => {
    expect(checkAnswer('app', { ...ok, app: 'Paytm' }, now)).toBe('Paytm')
    expect(checkAnswer('app', { ...ok, app: 'Venmo' }, now)).toBeNull()
  })
  test('UTR must be 12 digits', () => {
    expect(checkAnswer('utr', { ...ok, utr: '4123 4567 8901' }, now)).toBe('412345678901')
    expect(checkAnswer('utr', { ...ok, utr: '12345' }, now)).toBeNull()
  })
  test('caller must be a 10-digit mobile', () => {
    expect(checkAnswer('caller', { ...ok, caller: '+91 98765 43210' }, now)).toBe('9876543210')
    expect(checkAnswer('caller', { ...ok, caller: '12345' }, now)).toBeNull()
  })
  test('not understood -> null', () => expect(checkAnswer('amount', { understood: false, amount: 500 }, now)).toBeNull())
  test('skip only for optional fields', () => {
    expect(checkAnswer('utr', { understood: false, skip: true }, now)).toBe('skip')
    expect(checkAnswer('amount', { understood: false, skip: true }, now)).toBeNull()
  })
  test('localNow', () => expect(localNow(now)).toBe('2026-11-27T12:00 (Friday)'))
})
