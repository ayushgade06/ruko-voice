# Ruko — Pehle poocho.

Ruko is a voice-first web app for India. Someone who just got a suspicious phone call taps one button and speaks in Hindi, Hinglish, English or Marathi. Ruko tells them if it sounds like a scam and, if they have already paid, collects the cyber-fraud complaint (for the 1930 helpline) by voice.

**Step 1 (this build):** language picker, the voice loop (listen → live transcript → spoken echo), and a typing fallback.

```bash
npm install && npm run dev
```

- No API keys needed. Frontend only: it uses the browser's built-in Web Speech API.
- Use Chrome. Voice needs `localhost` or HTTPS. Chrome's speech recognition also needs internet.
- To test on an Android phone, connect it by USB and use port forwarding in `chrome://inspect`, so the phone opens `localhost:5173`. A LAN IP over plain HTTP will block the mic.
