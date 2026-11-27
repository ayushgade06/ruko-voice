// Rule-based scam understanding. No AI: same input, same answer, and it never says "safe".
import { findAt, hasAny, norm, parseAmount, phrases, type Phrase } from './parse'

export type ScamType =
  | 'digital_arrest'
  | 'bank_otp_kyc'
  | 'electricity_cut'
  | 'courier_customs'
  | 'investment_or_job'
  | 'wrong_transfer_refund'
  | 'relative_emergency'
  | 'other'

export type RedFlag = 'asksOtpPin' | 'asksMoneyOrQr' | 'remoteAppOrLink' | 'videoOrSecrecy' | 'threat'

export type Classification = {
  scamType: ScamType
  redFlags: RedFlag[]
  moneyAlreadySent: boolean
  callerStillOnLine: boolean
  amount: number | null
}

// `*` = prefix match on the last word (Marathi suffixes: पोलिसांनी, बँकेतून, पार्सलमध्ये).
const FLAGS: Record<RedFlag, Phrase[]> = {
  asksOtpPin: phrases([
    'otp', 'pin', 'cvv', 'password', 'code', 'sms wala number', 'number batao', 'otp sanga', 'otp batao',
    'bank details', 'card details', 'account number', 'card number', 'बैंक डिटेल्स', 'कार्ड नंबर', 'खाता नंबर',
    'ओटीपी', 'पिन', 'सीवीवी', 'पासवर्ड', 'कोड', 'एसएमएस वाला नंबर', 'नंबर बताओ', 'ओटीपी सांगा', 'कोड सांगा', 'पिन सांगा',
  ]),
  asksMoneyOrQr: phrases([
    'paise bhejo', 'payment', 'pay karo', 'transfer', 'fee', 'fees', 'fine laga', 'fine bharo', 'fine bharna', 'pay fine', 'a fine',
    'charge', 'charges', 'qr', 'scan', 'paise do', 'paise pathva', 'bhara',
    'पैसे भेजो', 'पेमेंट', 'पे करो', 'ट्रांसफर', 'फीस', 'फाइन', 'जुर्माना', 'चार्ज', 'क्यूआर', 'स्कैन', 'स्कॅन', 'पैसे दो',
    'पैसे पाठवा', 'भरा', 'दंड',
    'safe account', 'withdraw', 'gift card', 'crypto atm', 'bitcoin', 'सेफ अकाउंट',
  ]),
  remoteAppOrLink: phrases([
    'anydesk', 'any desk', 'teamviewer', 'team viewer', 'quicksupport', 'quick support', 'rustdesk', 'screen share', 'screen sharing',
    'app download', 'download', 'apk', 'link', 'link pe click', 'http', 'https', 'www', 'remote access', 'install',
    'एनीडेस्क', 'एनी डेस्क', 'टीमव्यूअर', 'टीम व्यूअर', 'क्विक सपोर्ट', 'स्क्रीन शेयर', 'स्क्रीन शेअर', 'डाउनलोड', 'एपीके', 'लिंक*',
  ]),
  videoOrSecrecy: phrases([
    'video call', 'videocall', 'camera on', 'kisi ko mat batana', 'kisi ko mat batao', 'ghar walon ko mat batana', 'mat batana',
    'phone mat kaatna', 'call mat kaatna', 'line pe rehna', 'konala sangu naka', 'phone kat karu naka',
    'वीडियो कॉल', 'विडियो कॉल', 'व्हिडिओ कॉल*', 'कैमरा ऑन', 'कॅमेरा चालू', 'किसी को मत बताना', 'किसी को मत बताओ', 'मत बताना',
    'घर वालों को मत बताना', 'फोन मत काटना', 'कॉल मत काटना', 'लाइन पे रहना', 'लाइन पर रहना', 'कोणाला सांगू नका', 'सांगू नका',
    'फोन कट करू नका', 'कॉल कट करू नका',
  ]),
  threat: phrases([
    'arrest', 'giraftar', 'police', 'cbi', 'ed', 'customs', 'narcotics', 'drugs', 'drug', 'money laundering', 'warrant', 'case darj',
    'bijli kat', 'bijli kaat', 'connection kat', 'connection kaat', 'account band', 'account block', 'sim band', 'atak', 'vij kapli jail', 'jail',
    'blocked', 'block', 'suspended', 'suspend', 'disconnected', 'disconnect', 'compromised', 'deactivated',
    'अरेस्ट', 'गिरफ्तार', 'पुलिस', 'पोलीस*', 'पोलिस*', 'सीबीआई', 'ईडी', 'कस्टम*', 'नारकोटिक्स', 'ड्रग*', 'मनी लॉन्ड्रिंग', 'मनी लांड्रिंग',
    'वारंट', 'केस दर्ज', 'बिजली कट', 'बिजली काट', 'कनेक्शन कट', 'अकाउंट बंद', 'खाता बंद', 'अकाउंट ब्लॉक', 'सिम बंद', 'अटक*',
    'वीज कापली', 'वीज कट', 'जेल',
  ]),
}

const DRUGS = phrases(['drugs', 'drug', 'narcotics', 'ड्रग*', 'नारकोटिक्स', 'अमली'])
const PARCEL = phrases(['parcel', 'package', 'पार्सल*', 'पैकेज'])

// First match wins, in this order.
const TYPES: [Exclude<ScamType, 'other'>, Phrase[]][] = [
  ['digital_arrest', phrases([
    'police', 'cbi', 'ed', 'narcotics', 'customs officer', 'arrest', 'giraftar', 'warrant', 'money laundering', 'digital arrest',
    'पुलिस', 'पोलीस*', 'पोलिस*', 'सीबीआई', 'ईडी', 'नारकोटिक्स', 'कस्टम ऑफिसर', 'कस्टम्स ऑफिसर', 'अरेस्ट', 'गिरफ्तार', 'वारंट',
    'मनी लॉन्ड्रिंग', 'मनी लांड्रिंग', 'डिजिटल अरेस्ट',
  ])],
  ['bank_otp_kyc', phrases([
    'bank', 'sbi', 'hdfc', 'icici', 'axis', 'kyc', 'atm', 'card band', 'account band', 'otp',
    'बैंक', 'बँक*', 'एसबीआई', 'एचडीएफसी', 'आईसीआईसीआई', 'केवाईसी', 'एटीएम', 'कार्ड बंद', 'अकाउंट बंद', 'खाता बंद', 'ओटीपी',
  ])],
  ['electricity_cut', phrases([
    'bijli', 'light bill', 'electricity', 'meter', 'msedcl', 'mseb', 'vij',
    'बिजली', 'लाइट बिल', 'लाईट बिल', 'लाइट बिल*', 'इलेक्ट्रिसिटी', 'मीटर', 'एमएसईडीसीएल', 'एमएसईबी', 'वीज*', 'महावितरण',
  ])],
  ['courier_customs', phrases([
    'courier', 'parcel', 'fedex', 'dhl', 'delivery', 'customs',
    'कूरियर', 'कुरियर', 'कुरिअर*', 'पार्सल*', 'फेडेक्स', 'डीएचएल', 'डिलीवरी', 'डिलिव्हरी', 'कस्टम*',
  ])],
  ['investment_or_job', phrases([
    'task', 'part time job', 'youtube like', 'rating', 'trading', 'invest*', 'double paise', 'paise double', 'crypto', 'telegram',
    'टास्क', 'पार्ट टाइम जॉब', 'यूट्यूब लाइक', 'रेटिंग', 'ट्रेडिंग', 'इन्वेस्ट*', 'इनवेस्ट*', 'निवेश', 'गुंतवणूक', 'डबल पैसे', 'पैसे डबल',
    'क्रिप्टो', 'टेलीग्राम', 'टेलिग्राम',
  ])],
  ['wrong_transfer_refund', phrases([
    'galti se', 'wrong transfer', 'refund', 'paise wapas', 'cashback', 'chukun',
    'गलती से', 'रॉन्ग ट्रांसफर', 'रिफंड', 'पैसे वापस', 'कैशबैक', 'चुकून', 'पैसे परत',
  ])],
  ['relative_emergency', phrases([
    'beta', 'beti', 'papa', 'bhai', 'accident', 'hospital', 'main aapka', 'pehchana', 'pehchaana',
    'बेटा', 'बेटी', 'पापा', 'भाई', 'एक्सीडेंट', 'एक्सिडेंट', 'हॉस्पिटल', 'अस्पताल', 'मैं आपका', 'पहचाना', 'मुलगा', 'मुलगी',
    'अपघात', 'दवाखान*',
  ])],
]

const SENT = phrases([
  'bhej diye', 'bhej diya', 'bhej di', 'bheje', 'de diye', 'transfer kar diya', 'transfer kar diye', 'pay kar diya', 'pay kar diye',
  'kat gaye', 'kat gaya', 'chale gaye', 'paise gaye', 'sent money', 'i sent', 'i have sent', 'paid', 'transferred', 'lost',
  'pathavle', 'pathavla', 'dile', 'gele',
  'भेज दिए', 'भेज दिये', 'भेज दिया', 'भेज दी', 'भेजे', 'दे दिए', 'दे दिये', 'ट्रांसफर कर दिया', 'ट्रांसफर कर दिए', 'पे कर दिया',
  'पे कर दिए', 'कट गए', 'कट गये', 'चले गए', 'चले गये', 'पैसे गए', 'पैसे गये', 'पाठवल*', 'दिले', 'गेले',
])
const NEGATION = new Set(['nahi', 'nahin', 'na', 'not', 'nako', 'didnt', 'didn', 'never', 'नहीं', 'नही', 'ना', 'नको', 'नाही', 'नाहीत'])

const ON_LINE = phrases([
  'abhi bhi line pe', 'abhi bhi line par', 'hold pe', 'hold par', 'on hold', 'call chalu hai', 'still on call', 'still on the line',
  'still on the call', 'wait kar raha', 'call chalu ahe', 'call chalu aahe',
  'अभी भी लाइन पे', 'अभी भी लाइन पर', 'होल्ड पे', 'होल्ड पर', 'कॉल चालू है', 'वेट कर रहा', 'कॉल चालू आहे', 'फोन चालू आहे', 'लाइनवर आहे',
])

/** True if a "sent" phrase occurs with no negation within two words of it ("maine paise nahi bheje" -> false). */
function sentIn(toks: string[]): boolean {
  return SENT.some((p) =>
    findAt(toks, p).some((i) => {
      const near = [...toks.slice(Math.max(0, i - 2), i), ...toks.slice(i + p.words.length, i + p.words.length + 2)]
      return !near.some((w) => NEGATION.has(w))
    }),
  )
}

// English negation only, and only *before* the phrase ("we will never ask for your OTP").
// Hindi "nahi" is deliberately not used: "OTP batao nahi to account band" is a real threat.
const NEVER = new Set(['never', 'not', 'dont', 'don', 'won', 'wont'])

/** A red-flag phrase counts unless "never/not/don't" sits within 6 words before it. */
const flagIn = (toks: string[], list: Phrase[]) =>
  list.some((p) => findAt(toks, p).some((i) => !toks.slice(Math.max(0, i - 6), i).some((w) => NEVER.has(w))))

/** `texts` = every recognition alternative; a match in any of them counts. */
export function classify(texts: string[]): Classification {
  const all = texts.map((x) => norm(x).split(' ').filter(Boolean))
  const any = (list: Phrase[]) => all.some((t) => hasAny(t, list))

  const redFlags = (Object.keys(FLAGS) as RedFlag[]).filter((f) => all.some((t) => flagIn(t, FLAGS[f])))
  const drugParcel = all.some((t) => hasAny(t, DRUGS) && hasAny(t, PARCEL))
  const scamType: ScamType = drugParcel ? 'digital_arrest' : (TYPES.find(([, list]) => any(list))?.[0] ?? 'other')
  // ponytail: amounts under ₹10 are almost always "ek aadmi" etc., not money; the read-back catches the rest.
  const amount = texts.map(parseAmount).find((a) => a !== null && a >= 10) ?? null

  return {
    scamType,
    redFlags,
    moneyAlreadySent: all.some(sentIn),
    callerStillOnLine: any(ON_LINE),
    amount,
  }
}
