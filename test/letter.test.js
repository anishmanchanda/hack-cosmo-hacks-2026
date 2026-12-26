import test from 'node:test'
import assert from 'node:assert/strict'
import { readLetter } from '../src/letter.js'
import { LETTERS } from './letters.js'
const get = t => Object.fromEntries(Object.entries(readLetter(t).found).map(([k, f]) => [k, f.value]))

test('every filled field quotes exact words from the letter, and every empty one gives a reason', () => {
  for (const l of LETTERS) for (const [k, f] of Object.entries(readLetter(l.text).found)) {
    for (const q of f.quotes) assert.ok(l.text.includes(q), `${l.id} ${k}`)
    assert.ok(f.value === null ? f.why : f.quotes.length, `${l.id} ${k}`)
  }
})
test('no wrong amount in any sample letter', () => {
  for (const l of LETTERS) for (const k of ['cost', 'gift', 'award', 'loan']) { const v = get(l.text)[k]; assert.ok(v === null || v === l.want[k], `${l.id} ${k} ${v}`) }
})
test('doubles only when the text says per semester', () => {
  assert.equal(get('State Grant $2,000 per semester').gift, 4000)
  assert.equal(get('State Grant $2,000 per semester ($4,000 per year)').gift, 4000)
  assert.equal(get('State Grant $2,000 a year, for 8 semesters').gift, 2000)
  for (const t of ['State Grant $2,000 fall', 'State Grant $2,000 per quarter', 'State Grant $2,000 per term', 'Amounts are per semester\nState Grant $2,000']) assert.equal(get(t).gift, null, t)
})
test('loans and work-study are never counted as grants', () => {
  const r = get('State Grant $2,000\nStafford Loan $3,000\nWork-Study $1,500')
  assert.equal(r.gift, 2000); assert.equal(r.loan, 3000)
  const mixed = get('You get a $5,000 grant and a $3,000 loan.'); assert.equal(mixed.gift, null); assert.equal(mixed.loan, null)
})
test('unclear money stays empty', () => {
  for (const t of ['State Grant $4k', 'State Grant $3,000 to $4,000', 'State Grant up to $3,000', 'State Grant $3,000 (4 years)', 'State Grant $9,000\nAll amounts shown are for four years.', 'State Grant $3,000\nState Grant $3,000', 'State Grant $3,000. This is a one-time award.', 'State Grant $3,000\nCity Grant', 'State Grant\nCity Grant\n$3,000\n$4,000', 'State Grant $3,000\nCity Grant ₹4,000']) assert.equal(get(t).gift, null, t)
  assert.equal(get('Total cost of attendance (4 years): $120,000').cost, null)
  assert.equal(get('You will receive the Hope Grant of $4,000.\nHope Grant   $4,000').gift, 4000)
})
test('totals are never added to their own parts, and no part is dropped silently', () => {
  const two = 'Pell Grant $7,395\nCity Grant $2,000\n'
  assert.equal(get(two + 'Grant Total $9,395').gift, 9395)
  assert.equal(get('Grants $9,395\n' + two).gift, null)
  assert.equal(get('Subsidized Loan $3,500\nUnsubsidized Loan $2,000\nLoan Total $5,500').loan, 5500)
  assert.equal(get('Pell Grant $7,395\nState Grant 5,000').gift, null)
  assert.equal(get('Pell Grant $7,395\nGrant details 2026-27').gift, 7395)
})
test('tuition is not the full cost, and a dash is not a minus sign', () => {
  assert.equal(get('Total cost of tuition and fees: $21,300').cost, null)
  assert.equal(get('Cost of Attendance – $42,500').cost, 42500)
  assert.equal(get('Pell Grant - $7,395').gift, 7395)
  assert.equal(get('Pell Grant -$7,395').gift, null)
})
test('text with nothing in it fills nothing', () => { for (const t of ['', 'Hello', '$', '\r\n\r\n']) assert.ok(Object.values(get(t)).every(v => v === null)) })
