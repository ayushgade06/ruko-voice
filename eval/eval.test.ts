// Accuracy check on 32 labelled call transcripts (18 scam / 14 legitimate), carried over from the
// earlier Ruko copilot. Report-only: prints catches and false alarms. Run: npm run eval
import { test } from 'vitest'
import cases from './cases.json'
import { classify } from '../src/lib/classify'

test('eval', () => {
  const rows = (cases as { id: string; label: string; text: string }[]).map((c) => {
    const r = classify([c.text])
    return { ...c, flagged: r.redFlags.length > 0, r }
  })
  const scams = rows.filter((r) => r.label === 'scam')
  const legit = rows.filter((r) => r.label !== 'scam')
  console.log(`Scams caught (FRAUD): ${scams.filter((r) => r.flagged).length} / ${scams.length}`)
  console.log(`False alarms on legitimate calls: ${legit.filter((r) => r.flagged).length} / ${legit.length}`)
  for (const r of rows.filter((r) => r.flagged !== (r.label === 'scam')))
    console.log(`  MISS ${r.label} ${r.id}: flags=${r.r.redFlags.join(',') || '-'} type=${r.r.scamType} :: ${r.text.slice(0, 90)}`)
})
