import { describe, expect, test } from 'vitest'
import { classify } from '../classify'

const c = (...texts: string[]) => classify(texts)

describe('classify', () => {
  test('Hindi (Roman): SBI asking OTP -> bank, OTP flag', () => {
    const r = c('Ek aadmi bol raha hai main SBI se hoon OTP maang raha hai')
    expect(r.scamType).toBe('bank_otp_kyc')
    expect(r.redFlags).toContain('asksOtpPin')
    expect(r.moneyAlreadySent).toBe(false)
  })

  test('Story 1 in Devanagari (how Chrome hi-IN writes it)', () => {
    const r = c('एक आदमी बोल रहा है मैं एसबीआई से हूं आपका केवाईसी बंद हो जाएगा ओटीपी बताओ')
    expect(r.scamType).toBe('bank_otp_kyc')
    expect(r.redFlags).toContain('asksOtpPin')
  })

  test('Story 2 (Hinglish): police + drugs parcel + secrecy -> digital arrest', () => {
    const r = c('Video call pe ek police wala bol raha hai mere Aadhaar pe drugs ka parcel mila hai, kisi ko mat batana warna arrest.')
    expect(r.scamType).toBe('digital_arrest')
    expect(r.redFlags).toEqual(expect.arrayContaining(['videoOrSecrecy', 'threat']))
  })

  test('drugs + parcel alone is digital arrest, not courier', () => {
    expect(c('they said a parcel with drugs is in my name').scamType).toBe('digital_arrest')
  })

  test('Story 3 (Marathi, Roman): money sent, 15000, electricity', () => {
    const r = c('Mala light bill cha call aala, vij kapli jail mhanun mi pandhra hajar pathavle')
    expect(r.scamType).toBe('electricity_cut')
    expect(r.moneyAlreadySent).toBe(true)
    expect(r.amount).toBe(15000)
  })

  test('Story 3 in Devanagari Marathi', () => {
    const r = c('मला लाईट बिलचा कॉल आला, वीज कापली जाईल म्हणून मी पंधरा हजार पाठवले')
    expect(r.scamType).toBe('electricity_cut')
    expect(r.moneyAlreadySent).toBe(true)
    expect(r.amount).toBe(15000)
    expect(r.redFlags).toContain('threat')
  })

  test('negation: "maine paise nahi bheje" is not money sent', () => {
    expect(c('maine paise nahi bheje').moneyAlreadySent).toBe(false)
    expect(c('मैंने पैसे नहीं भेजे').moneyAlreadySent).toBe(false)
    expect(c('मी पैसे पाठवले नाहीत').moneyAlreadySent).toBe(false)
  })

  test('money sent with amount: "Maine pandrah hazaar bhej diye"', () => {
    const r = c('Maine pandrah hazaar bhej diye')
    expect(r.moneyAlreadySent).toBe(true)
    expect(r.amount).toBe(15000)
  })

  test('innocent sentence: no red flags, no money, type other', () => {
    const r = c('Kisi ne call karke poocha aap kaise ho')
    expect(r.redFlags).toEqual([])
    expect(r.moneyAlreadySent).toBe(false)
    expect(r.scamType).toBe('other')
    expect(r.amount).toBeNull()
  })

  test('English courier fee', () => {
    const r = c('Someone from FedEx said my parcel is stuck and asked me to pay a customs fee')
    expect(r.scamType).toBe('courier_customs')
    expect(r.redFlags).toContain('asksMoneyOrQr')
  })

  test('English job scam on Telegram', () => {
    expect(c('I got a part time job offer on Telegram to like YouTube videos').scamType).toBe('investment_or_job')
  })

  test('Hindi Devanagari relative emergency asking money', () => {
    const r = c('एक लड़का बोला पापा मेरा एक्सीडेंट हो गया है हॉस्पिटल में हूं पैसे भेजो')
    expect(r.scamType).toBe('relative_emergency')
    expect(r.redFlags).toContain('asksMoneyOrQr')
  })

  test('wrong transfer story', () => {
    expect(c('galti se aapke account mein paise aa gaye, wapas kar do').scamType).toBe('wrong_transfer_refund')
  })

  test('caller still on line + remote app', () => {
    const r = c('wo abhi bhi line pe hai, bol raha hai anydesk download karo')
    expect(r.callerStillOnLine).toBe(true)
    expect(r.redFlags).toContain('remoteAppOrLink')
  })

  test('Marathi Devanagari police with suffix (पोलिसांनी) -> digital arrest', () => {
    expect(c('पोलिसांनी व्हिडिओ कॉल करून अटक करू म्हटलं').scamType).toBe('digital_arrest')
  })

  test('English "never ask for your OTP" is reassurance, not a red flag', () => {
    expect(c('The bank will never ask for your PIN or OTP over a call').redFlags).toEqual([])
  })

  test('Hindi "nahi to" (otherwise) does NOT cancel a red flag', () => {
    expect(c('OTP batao nahi to account band ho jayega').redFlags).toEqual(expect.arrayContaining(['asksOtpPin', 'threat']))
  })

  test('checks every recognition alternative, not just the first', () => {
    expect(c('kuch samajh nahi aaya', 'otp maang raha tha').redFlags).toContain('asksOtpPin')
  })
})
