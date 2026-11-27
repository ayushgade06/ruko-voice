# Ruko — Pehle poocho.

**Live demo:** https://ruko-voice.vercel.app (use Chrome; tap **Demo dekhiye** to watch without a mic)

## The problem

India recorded about **28 lakh reported cyber-fraud cases** and **over ₹22,000 crore lost in 2025**, roughly 7,700 cases a day, and those are only the reported ones. Most begin with a phone call: a fake bank officer asking for an OTP, a "power will be cut tonight" threat, or a fake CBI officer keeping someone on a video call in a "digital arrest". The people hit hardest are elders, small shopkeepers and first-time smartphone users, often not in English. If money has already gone, the first hour matters, because the bank can still freeze it. Reporting today means a long English web form or a stressful helpline call.

## What Ruko does

1. **Tap one button and speak** in Hindi, Hinglish, English or Marathi about the call you just got.
2. **Ruko says if it's a scam.** You get a red **"Yeh fraud hai"** with the reason, or an amber **"Pakka nahi keh sakte"** with what to check. It never says "safe".
3. **If you already paid**, it asks five short questions by voice: amount, time, payment app, 12-digit UTR, and the caller's number. It reads each answer back ("pandrah hazaar rupaye. Sahi hai?").
4. **A complaint card** shows the details in your language, plus an English summary for the 1930 operator.
5. **One tap to call 1930**, copy the complaint, open cybercrime.gov.in, or WhatsApp your family.

No microphone? Tap and type instead. Want to see it first? **Demo dekhiye** plays three scripted calls through the same pipeline.

## Run it

### With Docker (one command)

```bash
docker compose up --build    # then open http://localhost:3000
```

The first page load takes a few seconds while the dev server prepares files. No keys needed; to turn the AI on, run `ANTHROPIC_API_KEY=sk-ant-... docker compose up --build`.

### With Node

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 69 tests (classifier, parsers, eval)
npm run eval     # accuracy on 32 labelled calls
npm run build    # static site in dist/
```

**No API keys or `.env` needed.** Out of the box, Ruko is rules-only and runs entirely in the browser.

### Optional: Claude as a second opinion

Put a key in `.env.local`. Git ignores it and only the server reads it:

```bash
ANTHROPIC_API_KEY=sk-ant-...
# RUKO_MODEL=claude-sonnet-5-5   (default)
```

With a key, what you say on the Home screen is also sent to `/api/analyze` (`api/analyze.ts`). That endpoint asks Claude for the same structured reading the rules produce. **Rules stay the floor:** Claude can add red flags or name a scam type the rules missed, but it can never remove a warning, and the schema has no "safe" field. A small "AI ne bhi jaancha" badge shows when it contributed. If the key is missing, the request fails, or there's no answer within 8 seconds, Ruko quietly uses the rules alone. Settings shows which mode is on.

With a key, Claude also **reads your answers to the five complaint questions** (amount, time, app, UTR, caller number), so free-form replies like "26th November 5 pm", "kal shaam saadhe paanch baje" or "डेढ़ लाख" work in any of the four languages. Its answer is checked like typed input (a 12-digit UTR, a 10-digit mobile, a known app, a time that is not in the future) and is always read back for a "Sahi hai?" before it goes on the card. Without a key, or if Claude fails or times out, the built-in parsers read the answer instead.

## Accuracy

`npm run eval` runs the rules alone over 32 labelled call transcripts (18 scams, 14 legitimate calls; India and US; English, Hindi and Hinglish), carried over from the earlier Ruko copilot:

| Detector | Scams caught | False alarms |
|---|---|---|
| Ruko rules | 18 / 18 | 3 / 14 |

The 3 false alarms are legitimate calls that mention an OTP, the police, or a "charge". Ruko errs toward caution there on purpose. Missing a scam costs far more than a false alarm.

## Browser support

Chrome on Android and desktop works best: it has both speech recognition and speech output. Voice needs `localhost` or HTTPS. Where voice isn't supported (Firefox, some in-app browsers) or the mic is blocked, a yellow banner appears and **you can still type and tap through the whole flow**.

Testing on an Android phone: connect it by USB and use port forwarding in `chrome://inspect`, so the phone opens `localhost:5173`. A LAN IP over plain HTTP blocks the mic.

## Languages

Hindi, Hinglish (shown in Roman letters but spoken in Devanagari, because Indian voices read Roman Hindi badly), English, and Marathi (falls back to a Hindi voice if the phone has no Marathi voice). **Next:** Urdu, Tamil, Bengali.

## Architecture

The browser's Web Speech API turns speech into text. `src/lib/classify.ts` and `src/lib/parse.ts` understand it with rules: keyword lists in Roman, Devanagari-Hindi and Devanagari-Marathi spellings (Chrome writes "OTP" as "ओटीपी"), negation handling ("maine paise nahi bheje"), and number words in all three scripts ("pandrah hazaar", "पंधरा हजार", "sadhe teen hazaar"). Replies come from fixed templates in four languages (`src/lib/templates.ts`) and are spoken with `speechSynthesis`. One `useReducer` state machine in `App.tsx` drives every screen. Speech, typing, taps and the demo script all feed the same handler.

**Why rules first, not an AI model:** they work with no keys and no server, give the same safe answer every time, and can be tested (`npm test`). They also never say "safe": a new scam script can only land on UNSURE ("call the official number yourself"). The optional Claude check only adds to that.

## Privacy

- No call recording, no account, no database. Complaints and the family contact stay in your browser's `localStorage` (Settings → *Sab mitaayein* clears them).
- **Honest caveat:** Chrome's speech recognition sends your audio to Google's speech service to transcribe it.
- With the optional AI on, the transcribed text from the Home screen and your answers to the complaint questions (amount, time, app, UTR, caller number) are sent to Anthropic to understand them. Nothing is logged by Ruko.

## Limitations

- **Ruko does not file the complaint.** It prepares it. You give the details to 1930 or cybercrime.gov.in. The app says so on the card.
- New scam scripts the rules don't know may only get **UNSURE**, never "safe".
- Speech recognition quality depends on the phone, the network and background noise. After two failures it switches to buttons.

## Roadmap

- A phone number anyone can call from a keypad phone (IVR), with the same flow.
- 1930 / NCRP integration to send the complaint directly.
- More languages: Urdu, Tamil, Bengali.

## Deploy

`npm run build` produces a static `dist/` that works on Vercel or Netlify with default Vite settings (HTTPS is needed for the mic). On **Vercel**, `api/analyze.ts` also deploys as a serverless function. Add `ANTHROPIC_API_KEY` under Project → Settings → Environment Variables to turn the AI on, plus a Firewall rate limit on `/api/analyze`, since it spends your API credits. On Netlify or any static host, Ruko runs rules-only.

## License

MIT
