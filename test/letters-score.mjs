// Scores the reader on our made-up letters. "practice", "held" or nothing for both.
import { readLetter } from '../src/letter.js'
import { LETTERS } from './letters.js'
const MONEY = ['cost', 'gift', 'award', 'loan']
for (const [set, held] of [['practice', false], ['held', true]]) {
  if (process.argv[2] && process.argv[2] !== set) continue
  const n = { right: 0, all: 0, stated: 0, statedRight: 0, blank: 0, blankRight: 0, wrongMoney: 0, wrongOther: 0 }
  console.log(`\nMade-up letters, ${held ? 'held back until the parser was finished' : 'used to build the parser'}:`)
  for (const l of LETTERS.filter(x => x.held === held)) for (const [k, want] of Object.entries(l.want)) {
    const f = readLetter(l.text).found[k], ok = f.value === want
    n.all++; n.right += ok; n[want === null ? 'blank' : 'stated']++; if (ok) n[want === null ? 'blankRight' : 'statedRight']++
    if (!ok && f.value !== null) n[MONEY.includes(k) ? 'wrongMoney' : 'wrongOther']++
    if (!ok) console.log(`  ${l.id} ${k}: got ${f.value}, should be ${want}. ${f.why || ''}`)
  }
  console.log(`  ${n.right} of ${n.all} fields right (${Math.round(1000 * n.right / n.all) / 10}%). Stated: ${n.statedRight} of ${n.stated}. Rightly left empty: ${n.blankRight} of ${n.blank}. Wrong amounts: ${n.wrongMoney}. Other wrong entries: ${n.wrongOther}.`)
}
