// Pure text parsing. No browser APIs, so it runs under Vitest as-is.
// Chrome writes Hindi/Marathi in Devanagari (often English words too: ओटीपी, बैंक), so every
// word list carries Roman, Devanagari Hindi and Devanagari Marathi spellings, normalised by `norm`.

/** Lowercase, Devanagari digits -> ASCII, drop nukta/ZWJ, ँ -> ं, strip punctuation (keeps decimals), collapse spaces. */
export function norm(text: string): string {
  return text
    .normalize('NFD')
    .replace(/़/g, '') // nukta: फ़ -> फ, ड़ -> ड
    .normalize('NFC')
    .replace(/[​-‍]/g, '')
    .replace(/ँ/g, 'ं') // chandrabindu -> anusvara: हाँ == हां
    .toLowerCase()
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966))
    .replace(/(\d),(?=\d)/g, '$1') // 15,000 -> 15000
    .replace(/[^\p{L}\p{M}\p{N}\s.]/gu, ' ')
    .replace(/\.(?!\d)|(?<!\d)\./g, ' ') // keep only decimal points
    .replace(/(\d)(?=[^\d\s.])/g, '$1 ') // rs15000 / 15000rs
    .replace(/([^\d\s.])(?=\d)/g, '$1 ')
    .replace(/\s+/g, ' ')
    .trim()
}

const tokens = (text: string) => norm(text).split(' ').filter(Boolean)

// ---------- phrase matching (shared with classify.ts) ----------

/** A keyword is one or more words; a trailing `*` makes its last word a prefix (Marathi glues suffixes: बँकेतून). */
export type Phrase = { words: string[]; prefix: boolean }
export const phrases = (list: string[]): Phrase[] =>
  list.map((k) => ({ words: norm(k.replace(/\*$/, '')).split(' '), prefix: k.endsWith('*') }))

/** Start indices where `p` occurs in `toks`. */
export function findAt(toks: string[], p: Phrase): number[] {
  const out: number[] = []
  for (let i = 0; i + p.words.length <= toks.length; i++) {
    const ok = p.words.every((w, j) =>
      p.prefix && j === p.words.length - 1 ? toks[i + j].startsWith(w) : toks[i + j] === w,
    )
    if (ok) out.push(i)
  }
  return out
}
export const hasAny = (toks: string[], list: Phrase[]) => list.some((p) => findAt(toks, p).length > 0)

// ---------- number words ----------

// Index = value (1..99). "/" separates spellings of the same number.
const HI_DEV =
  'एक दो तीन चार पाँच छह/छः/छे सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह/पन्द्रह सोलह सत्रह अठारह उन्नीस बीस ' +
  'इक्कीस बाईस/बाइस तेईस/तेइस चौबीस पच्चीस छब्बीस सत्ताईस/सत्ताइस अट्ठाईस/अट्ठाइस उनतीस तीस ' +
  'इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस ' +
  'इकतालीस बयालीस तैंतालीस चवालीस/चौवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास ' +
  'इक्यावन/इक्कावन बावन तिरपन/तिरेपन चौवन/चौव्वन पचपन छप्पन सत्तावन अट्ठावन/अठावन उनसठ साठ ' +
  'इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ/सरसठ अड़सठ उनहत्तर सत्तर ' +
  'इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उनासी/उन्यासी अस्सी ' +
  'इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे ' +
  'इक्यानवे/इक्यानबे बानवे/बानबे तिरानवे/तिरानबे चौरानवे/चौरानबे पचानवे/पंचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे/निन्यानबे'

const HI_ROMAN =
  'ek do teen/tin char/chaar paanch/panch chhah/chhe/chah/chhai saat/sat aath/ath nau das/dus ' +
  'gyarah/gyara/gyaarah barah/baarah terah chaudah/chauda pandrah/pandra solah/sola satrah/satra atharah/athara unnis/unees/unnees bees/bis ' +
  'ikkis/ikkees bais/baais/baees teis/teyis chaubis/chobis/chaubees pachchis/pachis/pachees chhabbis/chabbis sattais/sattaees atthais/athais untis/untees tees/tis ' +
  'iktis/iktees battis/battees taintis/tetis chauntis/chautis paintis/pentis chhattis/chattis saintis/sentis adtis/artis untalis/unchalis chalis/chaalis/chalees ' +
  'iktalis bayalis/byalis taintalis/tetalis chavalis/chauvalis paintalis/pentalis chhiyalis/chiyalis saintalis/sentalis adtalis/artalis unchas/unchaas pachas/pachaas ' +
  'ikyavan/ikkyavan bavan/baavan tirpan/tirepan chauvan/chovan pachpan chhappan/chappan sattavan atthavan/athavan unsath saath/sath ' +
  'iksath basath tirsath chaunsath/chausath painsath/pensath chhiyasath sadsath/sarsath adsath/arsath unhattar sattar ' +
  'ikhattar/ikahattar bahattar tihattar chauhattar pachhattar/pachattar chhihattar/chihattar sathattar/satattar athhattar/athattar unasi/unaasi assi/assee ' +
  'ikyasi bayasi/byasi tirasi chaurasi pachasi chhiyasi sattasi atthasi/athasi navasi/nawasi nabbe ' +
  'ikyanve banve/baanve tiranve chauranve pachanve/panchanve chhiyanve sattanve atthanve/athanve ninyanve/ninyanbe'

const MR_DEV =
  'एक दोन तीन चार पाच सहा सात आठ नऊ दहा अकरा बारा तेरा चौदा पंधरा सोळा सतरा अठरा एकोणीस वीस ' +
  'एकवीस बावीस तेवीस चोवीस पंचवीस सव्वीस सत्तावीस अठ्ठावीस/अठ्ठाविस एकोणतीस तीस ' +
  'एकतीस बत्तीस तेहेतीस/तेहतीस चौतीस पस्तीस छत्तीस सदतीस अडतीस एकोणचाळीस चाळीस ' +
  'एक्केचाळीस बेचाळीस त्रेचाळीस चव्वेचाळीस पंचेचाळीस सेहेचाळीस सत्तेचाळीस अठ्ठेचाळीस एकोणपन्नास पन्नास ' +
  'एक्कावन्न/एक्कावन बावन्न त्रेपन्न चोपन्न पंचावन्न छप्पन्न सत्तावन्न अठ्ठावन्न एकोणसाठ साठ ' +
  'एकसष्ठ बासष्ठ त्रेसष्ठ चौसष्ठ पासष्ठ सहासष्ठ सदुसष्ठ अडुसष्ठ एकोणसत्तर सत्तर ' +
  'एकाहत्तर बाहत्तर त्र्याहत्तर चौर्याहत्तर पंचाहत्तर शहात्तर सत्याहत्तर अठ्ठ्याहत्तर एकोणऐंशी ऐंशी ' +
  'एक्क्याऐंशी ब्याऐंशी त्र्याऐंशी चौर्याऐंशी पंच्याऐंशी शहाऐंशी सत्त्याऐंशी अठ्ठ्याऐंशी एकोणनव्वद नव्वद ' +
  'एक्क्याण्णव ब्याण्णव त्र्याण्णव चौर्याण्णव पंच्याण्णव शहाण्णव सत्त्याण्णव अठ्ठ्याण्णव नव्व्याण्णव'

const MR_ROMAN =
  'ek don teen/tin char/chaar pach/paach saha saat/sat aath nau daha akra/akara bara/baara tera chauda pandhra/pandhara sola satra athra/athara ekonis/ekonees vees/vis ' +
  'ekvis/ekvees bavis tevis chovis panchvis savvis sattavis aththavis/atthavis/athavis ekontis tees/tis ' +
  'ektis battis tehetis/tetis chautis pastis chattis/chhattis sadtis adtis ekonchalis chalis/chaalis ' +
  'ekkechalis bechalis trechalis chavvechalis panchechalis sehechalis sattechalis aththechalis/atthechalis ekonpannas pannas ' +
  'ekkavanna/ekkavan bavanna trepanna/trepan chopanna/chopan panchavanna chhappanna/chappanna sattavanna aththavanna/atthavanna ekonsath saath/sath ' +
  'eksashta basashta tresashta chausashta pasashta sahasashta sadusashta adusashta ekonsattar sattar ' +
  'ekahattar bahattar tryahattar chauryahattar panchahattar shahattar satyahattar aththyahattar ekonainshi ainshi ' +
  'ekkyainshi byainshi tryainshi chauryainshi panchyainshi shahainshi sattyainshi aththyainshi ekonnavvad navvad ' +
  'ekkyannav byannav tryannav chauryannav panchyannav shahannav sattyannav aththyannav navvyannav'

const EN_ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')
const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']

const WORDS = new Map<string, number>()
const addTable = (table: string) =>
  table.split(' ').forEach((group, i) => group.split('/').forEach((w) => WORDS.set(norm(w), i + 1)))
const addAll = (value: number, words: string[]) => words.forEach((w) => WORDS.set(norm(w), value))

;[HI_DEV, HI_ROMAN, MR_DEV, MR_ROMAN].forEach(addTable)
EN_ONES.forEach((w, i) => WORDS.set(w, i))
EN_TENS.forEach((w, i) => w && WORDS.set(w, i * 10))
addAll(0, ['shunya', 'shoonya', 'sunya', 'शून्य', 'जीरो', 'ज़ीरो', 'झिरो', 'शुन्य'])
addAll(1.5, ['dedh', 'derh', 'डेढ़', 'deed', 'दीड'])
addAll(2.5, ['dhai', 'adhai', 'ढाई', 'अढ़ाई', 'adich', 'adeech', 'अडीच'])
addAll(0.5, ['aadha', 'adha', 'आधा', 'ardha', 'अर्धा'])
// Marathi glues hundreds: पाचशे = 500.
'दोन तीन चार पाच सहा सात आठ नऊ'.split(' ').forEach((w, i) => WORDS.set(norm(w + 'शे'), (i + 2) * 100))
'don tin char pach saha sat aath nau'.split(' ').forEach((w, i) => WORDS.set(w + 'she', (i + 2) * 100))

const EN_TEN_WORDS = new Set(EN_TENS.filter(Boolean))
const EN_UNIT_WORDS = new Set(EN_ONES.slice(1, 10))

const MULT = new Map<string, number>()
const addMult = (value: number, words: string[]) => words.forEach((w) => MULT.set(norm(w), value))
addMult(100, ['sau', 'सौ', 'shambhar', 'शंभर', 'hundred'])
addMult(1000, ['hazaar', 'hazar', 'hajar', 'hajaar', 'hazzar', 'thousand', 'k', 'हज़ार', 'हजार'])
addMult(1e5, ['lakh', 'lac', 'laakh', 'lakhs', 'लाख'])
addMult(1e6, ['million'])
addMult(1e7, ['crore', 'crores', 'karod', 'karor', 'करोड़', 'करोड', 'कोटी', 'koti'])

// Modifiers on the next number: sadhe teen = 3.5; before a multiplier alone: sava lakh = 1.25 lakh.
const MOD = new Map<string, number>()
const addMod = (value: number, words: string[]) => words.forEach((w) => MOD.set(norm(w), value))
addMod(0.25, ['sava', 'savva', 'सवा', 'सव्वा'])
addMod(0.5, ['sadhe', 'saadhe', 'sade', 'saade', 'साढ़े', 'साढे', 'साडे'])
addMod(-0.25, ['paune', 'pone', 'पौने', 'pavne', 'पावणे'])

// Roman "saath" is also "with" (mere saath = with me), not 60.
const WITH = new Set(['mere', 'ke', 'uske', 'unke', 'tere', 'apne', 'hamare', 'iske', 'kiske', 'ki', 'tumhare', 'aapke'])

function numberToken(tok: string, prev?: string): number | undefined {
  if (/^\d+(\.\d+)?$/.test(tok)) return parseFloat(tok)
  if ((tok === 'saath' || tok === 'sath') && prev && WITH.has(prev)) return undefined
  return WORDS.get(tok)
}

type Run = { value: number; start: number; end: number } // end is exclusive

/** Every spoken/written number in `toks`, e.g. ["do","lakh","pachas","hazaar"] -> 250000. */
function runs(toks: string[]): Run[] {
  const out: Run[] = []
  let start = -1
  let total = 0
  let group: number | null = null
  let mod: number | null = null
  let last: '' | 'num' | 'mult' | 'mod' | 'and' = ''
  let lastEnTen = false
  const flush = (end: number) => {
    if (start >= 0 && (total || group !== null)) out.push({ value: total + (group ?? 0), start, end })
    start = -1
    total = 0
    group = null
    mod = null
    last = ''
  }

  toks.forEach((tok, i) => {
    const n = numberToken(tok, toks[i - 1])
    if (n !== undefined) {
      const v = mod !== null ? n + mod : n
      mod = null
      if (start < 0) {
        start = i
        group = v
      } else if (last === 'num' && lastEnTen && EN_UNIT_WORDS.has(tok)) {
        group = (group ?? 0) + v // "fifty five"
      } else if (last === 'num') {
        flush(i) // two numbers in a row ("10 20") are separate
        start = i
        group = v
      } else {
        group = (group ?? 0) + v // after a multiplier: "paanch hazaar do sau"
      }
      last = 'num'
      lastEnTen = EN_TEN_WORDS.has(tok)
      return
    }
    lastEnTen = false
    const m = MULT.get(tok)
    if (m !== undefined) {
      if (start < 0) start = i
      const base = group ?? (mod !== null ? 1 + mod : 1)
      mod = null
      if (m === 100) group = base * 100
      else {
        total += base * m
        group = null
      }
      last = 'mult'
      return
    }
    const md = MOD.get(tok)
    if (md !== undefined) {
      if (last === 'num') flush(i)
      if (start < 0) start = i
      mod = md
      last = 'mod'
      return
    }
    if (tok === 'and' && start >= 0) {
      last = 'and'
      return
    }
    flush(i)
  })
  flush(toks.length)
  return out
}

/**
 * Money amount in rupees, or null. "15,000", "Rs 15000", "₹1.5 lakh", "pandrah hazaar", "पंधरा हजार",
 * "sadhe teen hazaar", "15 hazaar".
 * ponytail: picks the largest number in the text, so "ek aadmi ne 500 liye" -> 500. Good enough with the read-back.
 */
export function parseAmount(text: string): number | null {
  const values = runs(tokens(text)).map((r) => r.value).filter((v) => v > 0)
  return values.length ? Math.round(Math.max(...values) * 100) / 100 : null
}

/** Digits from digit words / digits / Devanagari digits; "double nine" -> 99, "ninety eight" -> 98. */
function digitsOf(text: string): string {
  let out = ''
  let repeat = 1
  let prevEnTen = false
  for (const tok of tokens(text)) {
    if (tok === 'double' || tok === 'डबल') {
      repeat = 2
      continue
    }
    if (tok === 'triple' || tok === 'ट्रिपल') {
      repeat = 3
      continue
    }
    let d: string | undefined
    if (/^\d+$/.test(tok)) d = tok
    else {
      const v = WORDS.get(tok)
      if (v !== undefined && Number.isInteger(v) && v < 100) d = String(v)
    }
    if (d === undefined) {
      repeat = 1
      prevEnTen = false
      continue
    }
    if (prevEnTen && EN_UNIT_WORDS.has(tok)) out = out.slice(0, -1) + d
    else out += d.repeat(repeat)
    repeat = 1
    prevEnTen = EN_TEN_WORDS.has(tok)
  }
  return out
}

/** 12-digit UTR, or null. Also finds one inside a pasted bank SMS. */
export function parseUTR(text: string): string | null {
  const d = digitsOf(text)
  if (/^\d{12}$/.test(d)) return d
  return norm(text).match(/(?<!\d)(\d{12})(?!\d)/)?.[1] ?? null
}

/** 10-digit Indian mobile (6-9 first), +91 / 91 / 0 stripped, or null. */
export function parsePhone(text: string): string | null {
  let d = digitsOf(text)
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  if (/^[6-9]\d{9}$/.test(d)) return d
  return norm(text).match(/(?<!\d)(?:91)?([6-9]\d{9})(?!\d)/)?.[1] ?? null
}

// ---------- yes / no / skip ----------

const YES = phrases([
  'haan', 'han', 'ha', 'haa', 'haanji', 'ho', 'hoy', 'yes', 'yeah', 'yep', 'bilkul', 'sahi', 'theek hai', 'thik hai',
  'correct', 'right', 'ok', 'okay', 'barobar',
  'हां', 'हा', 'हांजी', 'जी हां', 'हो', 'होय', 'यस', 'येस', 'बिल्कुल', 'बिलकुल', 'सही', 'ठीक है', 'करेक्ट', 'राइट', 'ओके', 'बरोबर',
])
const JI = phrases(['ji', 'जी'])
const NO = phrases([
  'nahi', 'nahin', 'nai', 'na', 'nako', 'no', 'nope', 'galat', 'wrong',
  'नहीं', 'नही', 'ना', 'नको', 'नाही', 'नो', 'गलत', 'रॉन्ग', 'चूक',
])

/** "yes" / "no" / null. Both present -> null, except "ji nahi" (polite no). */
export function parseYesNo(text: string): 'yes' | 'no' | null {
  const t = tokens(text)
  const yes = hasAny(t, YES)
  const no = hasAny(t, NO)
  if (yes && no) return null
  if (no) return 'no'
  if (yes || hasAny(t, JI)) return 'yes'
  return null
}

const SKIP = phrases([
  'pata nahi', 'pata nahin', 'nahi pata', 'nahi hai', 'nahin hai', 'skip', 'dont know', 'don t know', 'not available', 'maahit nahi', 'mahit nahi',
  'पता नहीं', 'पता नही', 'नहीं पता', 'नहीं है', 'नही है', 'माहित नाही', 'माहिती नाही', 'नाही आहे', 'स्किप',
])
/** "I don't have it" for the optional UTR / caller-number questions. */
export const isSkip = (text: string) => hasAny(tokens(text), SKIP)

// ---------- payment app ----------

export type AppName = 'PhonePe' | 'Google Pay' | 'Paytm' | 'BHIM' | 'Bank app' | 'Other'
const APPS: [AppName, Phrase[]][] = [
  ['PhonePe', phrases(['phonepe', 'phone pe', 'phone pay', 'फोनपे', 'फोन पे', 'फोन पर'])],
  ['Google Pay', phrases(['gpay', 'g pay', 'google pay', 'google pe', 'googlepay', 'गूगल पे', 'गुगल पे', 'जीपे', 'जी पे', 'गूगल पेमेंट'])],
  ['Paytm', phrases(['paytm', 'pay tm', 'पेटीएम'])],
  ['BHIM', phrases(['bhim', 'भीम'])],
  ['Bank app', phrases(['net banking', 'netbanking', 'internet banking', 'bank app', 'bank', 'card', 'नेट बैंकिंग', 'बैंक*', 'बँक*', 'कार्ड'])],
]
export function parseApp(text: string): AppName | null {
  const t = tokens(text)
  return APPS.find(([, list]) => hasAny(t, list))?.[0] ?? null
}

// ---------- time ----------

const AGO = /(pehle|pahle|purvi|poorvi|aadhi|adhi|ago|before|पहले|पहिले|पूर्वी|आधी)$/
const MIN = /^(min|मिन)/
const HOUR = /^(ghant|hour|hr|tas|taas|घंट|घण्ट|तास)/
const NOW = new Set(['abhi', 'अभी', 'atta', 'aatta', 'attach', 'aattach', 'आत्ता', 'आत्ताच', 'now'])
const PARTS: [RegExp, number][] = [
  [/^(subah|subha|morning|sakali|sakaali|सुबह|सकाळी)$/, 9],
  [/^(dopahar|dopehar|dupahar|afternoon|dupari|दोपहर|दुपारी)$/, 13],
  [/^(shaam|sham|evening|sandhyakali|शाम|संध्याकाळी)$/, 18],
  [/^(raat|night|ratri|रात|रात्री)$/, 21],
]
const YESTERDAY = new Set(['kal', 'kaal', 'yesterday', 'कल', 'काल'])

// Month names (Roman, Hindi, Marathi). A month only counts next to a day number, so "may" / "मई" alone is ignored.
const MONTHS = [
  'jan january जनवरी जानेवारी',
  'feb february फरवरी फेब्रुवारी',
  'mar march मार्च',
  'apr april अप्रैल एप्रिल',
  'may मई मे',
  'jun june जून',
  'jul july जुलाई जुलै',
  'aug august अगस्त ऑगस्ट',
  'sep sept september सितंबर सितम्बर सप्टेंबर',
  'oct october अक्टूबर अक्तूबर ऑक्टोबर',
  'nov november नवंबर नवम्बर नोव्हेंबर',
  'dec december दिसंबर दिसम्बर डिसेंबर',
].map((names) => names.split(' ').map(norm))
// Devanagari names may carry a glued suffix (नोव्हेंबरला); Roman ones must match exactly.
const monthOf = (tok: string) =>
  MONTHS.findIndex((names) => names.some((n) => tok === n || (/^[ऀ-ॿ]/.test(n) && n.length > 2 && tok.startsWith(n))))
const FILLER = new Set(['th', 'st', 'nd', 'rd', 'of', 'the', 'at', 'tarikh', 'तारीख', 'तारीखला', 'ko', 'को'])
const CLOCK = new Set(['baje', 'bje', 'bajey', 'baja', 'बजे', 'vajta', 'wajta', 'वाजता', 'वाजले', 'oclock', 'o', 'pm', 'am', 'पीएम', 'एएम'])
const PM = new Set(['pm', 'पीएम'])
const AM = new Set(['am', 'एएम'])

/** "5 pm", "5:30 baje", "saadhe paanch baje", "शाम 5" -> [hour, minute] as said (not yet am/pm-adjusted). */
function clockOf(t: string[], nums: Run[], skip: Run | undefined, partAt: (i: number) => boolean): [number, number] | null {
  for (const r of nums) {
    if (r === skip || r.value <= 0 || r.value >= 25) continue
    let after = r.end
    let min = 0
    const next = nums.find((x) => x.start === r.end)
    if (next && Number.isInteger(next.value) && next.value < 60 && CLOCK.has(t[next.end])) {
      min = next.value // "5 30 pm"
      after = next.end
    }
    if (!CLOCK.has(t[after]) && !partAt(r.start - 1) && !partAt(after)) continue
    const h = Math.floor(r.value)
    const frac = r.value - h
    // "5.30" typed -> 30 minutes; "saadhe paanch" (5.5) -> 30 minutes
    if (frac) min = r.end - r.start === 1 && /\./.test(t[r.start]) ? Math.round(frac * 100) : Math.round(frac * 60)
    return min < 60 ? [h, min] : null
  }
  return null
}

/** When the money went. "das minute pehle", "aaj subah", "kal shaam", "abhi", "26 November 5 pm", "26 नवंबर शाम 5 बजे". */
export function parseTime(text: string, now: Date): Date | null {
  const t = norm(text).replace(/\bp m\b/g, 'pm').replace(/\ba m\b/g, 'am').split(' ').filter((w) => w && !FILLER.has(w))
  const nums = runs(t)
  for (let i = 0; i < t.length; i++) {
    const unit = MIN.test(t[i]) ? 60_000 : HOUR.test(t[i]) ? 3_600_000 : 0
    if (!unit || !t.slice(i, i + 3).some((w) => AGO.test(w))) continue
    const n = nums.find((r) => r.end === i)?.value ?? 1
    return new Date(now.getTime() - n * unit)
  }
  if (t.some((w) => NOW.has(w))) return new Date(now)

  // "26 November" or "November 26"
  let date: { month: number; day: number; run: Run } | undefined
  t.forEach((w, i) => {
    const month = monthOf(w)
    if (date || month < 0) return
    const run = nums.find((r) => (r.end === i || r.start === i + 1) && Number.isInteger(r.value) && r.value >= 1 && r.value <= 31)
    if (run) date = { month, day: run.value, run }
  })

  const yesterday = t.some((w) => YESTERDAY.has(w))
  const part = PARTS.find(([re]) => t.some((w) => re.test(w)))?.[1]
  const clock = clockOf(t, nums, date?.run, (i) => i >= 0 && i < t.length && PARTS.some(([re]) => re.test(t[i])))
  if (!date && !yesterday && part === undefined && !clock) return null

  const d = new Date(now)
  if (date) d.setFullYear(now.getFullYear(), date.month, date.day)
  else if (yesterday) d.setDate(d.getDate() - 1)
  if (clock) {
    let [h, m] = clock
    const pm = t.some((w) => PM.has(w)) || part === 13 || part === 18 || (part === 21 && h >= 6)
    const am = t.some((w) => AM.has(w)) || part === 9
    if (pm && h < 12) h += 12
    else if (am && h === 12) h = 0
    // ponytail: bare "5 baje" with no am/pm/part of day -> 1-6 means evening (few pay at 3 am); the read-back confirms it.
    else if (!pm && !am && h >= 1 && h <= 6) h += 12
    d.setHours(h, m, 0, 0)
  } else if (part !== undefined) d.setHours(part, 0, 0, 0)

  // Money already went, so a time in the future means the last such day: last year for a date, yesterday for a clock time.
  if (d > now) {
    if (date) d.setFullYear(d.getFullYear() - 1)
    else if (!yesterday) d.setDate(d.getDate() - 1)
  }
  return d
}

// ---------- read-back helpers ----------

const HI_WORDS = HI_DEV.split(' ').map((g) => g.split('/')[0])
const MR_WORDS = MR_DEV.split(' ').map((g) => g.split('/')[0])
const enUnder100 = (n: number) => (n < 20 ? EN_ONES[n] : EN_TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + EN_ONES[n % 10] : ''))

/** Rupee amount in words, Indian system: 15000 -> "पंद्रह हज़ार" / "पंधरा हजार" / "fifteen thousand". */
export function amountWords(amount: number, lang: 'hi' | 'mr' | 'en'): string {
  const n = Math.round(amount)
  if (n === 0) return lang === 'en' ? 'zero' : 'शून्य'
  const small = (k: number) => (lang === 'en' ? enUnder100(k) : (lang === 'mr' ? MR_WORDS : HI_WORDS)[k - 1])
  const [crore, lakh, thousand, hundred] =
    lang === 'en' ? ['crore', 'lakh', 'thousand', 'hundred'] : lang === 'mr' ? ['कोटी', 'लाख', 'हजार', ''] : ['करोड़', 'लाख', 'हज़ार', 'सौ']
  const parts: string[] = []
  const c = Math.floor(n / 1e7)
  if (c) parts.push(amountWords(c, lang) + ' ' + crore)
  const l = Math.floor(n / 1e5) % 100
  if (l) parts.push(small(l) + ' ' + lakh)
  const th = Math.floor(n / 1000) % 100
  if (th) parts.push(small(th) + ' ' + thousand)
  const h = Math.floor(n / 100) % 10
  if (h) parts.push(lang === 'mr' ? (h === 1 ? 'शंभर' : MR_WORDS[h - 1] + 'शे') : small(h) + ' ' + hundred)
  const rest = n % 100
  if (rest) parts.push(small(rest))
  return parts.join(' ')
}

/** "412345678901" -> "4 1 2 3, 4 5 6 7, 8 9 0 1" so TTS reads digit by digit. */
export const spokenDigits = (digits: string, size: number) =>
  (digits.match(new RegExp(`.{1,${size}}`, 'g')) ?? []).map((g) => g.split('').join(' ')).join(', ')
export const groupedDigits = (digits: string, size: number) => (digits.match(new RegExp(`.{1,${size}}`, 'g')) ?? []).join(' ')
