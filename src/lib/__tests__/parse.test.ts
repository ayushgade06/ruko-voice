import { describe, expect, test } from 'vitest'
import { amountWords, parseAmount, parseApp, parsePhone, parseTime, parseUTR, parseYesNo, spokenDigits } from '../parse'

describe('parseAmount', () => {
  test.each([
    ['15000', 15000],
    ['15,000', 15000],
    ['Rs 15000', 15000],
    ['₹15,000.00', 15000],
    ['pandrah hazaar', 15000],
    ['पंद्रह हज़ार', 15000],
    ['पंधरा हजार', 15000],
    ['fifteen thousand', 15000],
    ['pandhra hajar', 15000],
    ['15 hazaar', 15000],
    ['dedh lakh', 150000],
    ['1.5 lakh', 150000],
    ['dhai hazaar', 2500],
    ['sadhe teen hazaar', 3500],
    ['do lakh pachas hazaar', 250000],
    ['one hundred and fifty five', 155],
    ['पाच हजार पाचशे', 5500],
    ['sava lakh', 125000],
  ])('%s -> %d', (text, want) => expect(parseAmount(text)).toBe(want))

  test('no number -> null', () => expect(parseAmount('pata nahi')).toBeNull())
  test('"saath" meaning "with" is not 60', () => expect(parseAmount('mere saath fraud hua')).toBeNull())
})

describe('parseUTR', () => {
  test('digits with spaces', () => expect(parseUTR('4123 4567 8901')).toBe('412345678901'))
  test('Hindi digit words', () => expect(parseUTR('चार एक दो तीन चार पांच छह सात आठ नौ शून्य एक')).toBe('412345678901'))
  test('found inside a pasted bank SMS', () =>
    expect(parseUTR('Rs.15000.00 debited from A/c XX1234 on 27-11-26. UPI Ref No 412345678901.')).toBe('412345678901'))
  test('11 digits -> null', () => expect(parseUTR('41234567890')).toBeNull())
})

describe('parsePhone', () => {
  test('+91 prefix', () => expect(parsePhone('+91 98765 43210')).toBe('9876543210'))
  test('too short -> null', () => expect(parsePhone('12345')).toBeNull())
  test('English digit words with "double"', () => expect(parsePhone('double nine eight seven six five four three two one')).toBe('9987654321'))
  test('must start with 6-9', () => expect(parsePhone('1234567890')).toBeNull())
})

describe('parseYesNo', () => {
  test.each([
    ['haan', 'yes'],
    ['ho', 'yes'],
    ['हाँ', 'yes'],
    ['nahi', 'no'],
    ['nako', 'no'],
    ['ji nahi', 'no'],
    ['sahi nahi hai', null],
    ['kuch bhi', null],
  ])('%s -> %s', (text, want) => expect(parseYesNo(text)).toBe(want))
})

describe('parseApp', () => {
  test('phone pe se', () => expect(parseApp('phone pe se')).toBe('PhonePe'))
  test('gpay', () => expect(parseApp('gpay')).toBe('Google Pay'))
  test('net banking', () => expect(parseApp('net banking se')).toBe('Bank app'))
  test('unknown', () => expect(parseApp('pata nahi')).toBeNull())
})

describe('parseTime', () => {
  const now = new Date('2026-11-27T12:00:00')
  const hm = (d: Date | null) => d && `${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
  test('das minute pehle', () => expect(hm(parseTime('das minute pehle', now))).toBe('27 11:50'))
  test('daha minita purvi', () => expect(hm(parseTime('daha minita purvi', now))).toBe('27 11:50'))
  test('दहा मिनिटांपूर्वी (fused)', () => expect(hm(parseTime('दहा मिनिटांपूर्वी', now))).toBe('27 11:50'))
  test('do ghante pehle', () => expect(hm(parseTime('do ghante pehle', now))).toBe('27 10:00'))
  test('aaj subah', () => expect(hm(parseTime('aaj subah', now))).toBe('27 9:00'))
  test('kal shaam', () => expect(hm(parseTime('kal shaam', now))).toBe('26 18:00'))
  test('abhi', () => expect(hm(parseTime('abhi', now))).toBe('27 12:00'))
  test('nothing', () => expect(parseTime('pata nahi', now)).toBeNull())
  const md = (d: Date | null) => d && `${d.getFullYear()}-${d.getMonth() + 1}-${hm(d)}`
  test.each([
    ['26th November 5 pm', '2026-11-26 17:00'],
    ['26th of November at 5 p.m.', '2026-11-26 17:00'],
    ['November 26, 5:30 pm', '2026-11-26 17:30'],
    ['26 नवंबर शाम 5 बजे', '2026-11-26 17:00'],
    ['26 नोव्हेंबर संध्याकाळी 5 वाजता', '2026-11-26 17:00'],
    ['chhabbis november shaam paanch baje', '2026-11-26 17:00'],
    ['kal shaam saadhe paanch baje', '2026-11-26 17:30'],
    ['aaj subah 11 baje', '2026-11-27 11:00'],
    ['10 am', '2026-11-27 10:00'],
    ['5 baje', '2026-11-26 17:00'], // 17:00 today is still ahead at noon -> yesterday
    ['raat 10 baje', '2026-11-26 22:00'],
    ['20 november', '2026-11-20 12:00'],
    ['5 december', '2025-12-5 12:00'], // future date -> last year
  ])('%s', (text, want) => expect(md(parseTime(text, now))).toBe(want))
  test('a lone month word is not a date', () => expect(parseTime('may be', now)).toBeNull())
})

describe('read-back', () => {
  test('amount words', () => {
    expect(amountWords(15000, 'hi')).toBe('पंद्रह हज़ार')
    expect(amountWords(15000, 'mr')).toBe('पंधरा हजार')
    expect(amountWords(150500, 'en')).toBe('one lakh fifty thousand five hundred')
    expect(amountWords(3500, 'mr')).toBe('तीन हजार पाचशे')
  })
  test('digits in groups', () => expect(spokenDigits('412345678901', 4)).toBe('4 1 2 3, 4 5 6 7, 8 9 0 1'))
})
