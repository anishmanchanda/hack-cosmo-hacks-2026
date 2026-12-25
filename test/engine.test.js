import test from 'node:test'
import assert from 'node:assert/strict'
import { SCALES, compare, yearsPaid, total, gpa, lower } from '../src/engine.js'
let seed = 7; const r = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n }
const L = (s, credits = 3) => s.split(' ').map(x => ({ g: SCALES.us.grades.findIndex(y => y[0] === x), credits }))
// The renewal rules written a second time, on purpose, without using anything from the engine.
const paidAgain = (o, years, scale) => {
  if (!o.award || !(o.min || o.minCredits)) return years.length
  const value = c => SCALES[scale].grades[c.g][1]; let warnings = o.probation ? 1 : 0
  for (let y = 1; y < years.length; y++) {
    if (y < (o.firstCheck || 1)) continue
    const all = years.slice(0, y).flat(), avg = all.reduce((t, c) => t + value(c) * c.credits, 0) / all.reduce((t, c) => t + c.credits, 0)
    const passed = years[y - 1].reduce((t, c) => t + (value(c) > 0 ? c.credits : 0), 0)
    if (avg < (o.min || 0) - 1e-9 || passed < (o.minCredits || 0)) { if (!warnings) return y; warnings = 0 }
  }
  return years.length
}
const plain = { cost: 30000, gift: 0, award: 0 }

test('smallest slip matches trying every combination, 1,000 random cases with a catch', () => {
  let catches = 0, withProbation = 0, bothRules = 0, impossible = 0
  for (let n = 0; n < 20000 && catches < 1000; n++) {
    const scale = r(2) ? 'us' : 'ten', last = SCALES[scale].grades.length - 1, N = 3 + r(2)
    const grades = Array.from({ length: N }, (_, y) => Array.from({ length: 1 + r(3) }, () => ({ g: r(last), credits: [1.5, 2, 3, 4][r(4)] })))
    const a = { cost: 30000 + r(9) * 1000, gift: 0, award: 6000 + r(9) * 1000, min: (scale === 'us' ? 2 : 5) + r(16) / 10, firstCheck: 1 + r(2), probation: !!r(2) }
    const b = { ...plain, cost: 26000 + r(9) * 1000 }
    if (r(3) === 0) a.minCredits = 1 + r(6)
    if (r(2)) Object.assign(b, { cost: b.cost + 5000, award: 5000, min: (scale === 'us' ? 2 : 5) + r(16) / 10, firstCheck: 1 + r(2), probation: !!r(2) })
    const got = compare([a, b], grades, scale)
    if (got.kind !== 'catch' || got.cheaper !== 0) continue
    catches++; withProbation += a.probation; bothRules += b.award > 0
    const flat = grades.slice(0, -1).flat(); let best = Infinity
    const walk = (i, steps, now) => {
      if (steps >= best) return
      if (i === flat.length) {
        let k = 0; const g = grades.map((y, yi) => yi === N - 1 ? y : y.map(c => ({ ...c, g: now[k++] })))
        if (total(a, N, paidAgain(a, g, scale)) > total(b, N, paidAgain(b, g, scale))) best = steps
        return
      }
      walk(i + 1, steps, [...now, flat[i].g]); walk(i + 1, steps + 1, [...now, lower(flat[i].g, scale)])
    }
    walk(0, 0, []); impossible += best === Infinity
    assert.equal(got.slip ? got.slip.count : Infinity, best, JSON.stringify({ a, b, grades, scale }))
  }
  console.log(`compared ${catches} cases with a catch: ${withProbation} with a warning year, ${bothRules} where both offers have a rule, ${impossible} where no slip can do it`)
  assert.ok(catches === 1000 && withProbation >= 100 && bothRules >= 100)
})
test('the slip shown really does lose the scholarship', () => {
  const a = { cost: 40000, gift: 0, award: 15000, min: 3, minCredits: 0 }, g = [L('A B B C+'), L('B B B B'), L('B B B B'), L('B B B B')]
  const c = compare([a, plain], g, 'us'), slipped = g.map(y => y.map(x => ({ ...x })))
  c.slip.courses.forEach(({ year, course }) => { slipped[year][course].g = lower(slipped[year][course].g, 'us') })
  assert.equal(yearsPaid(a, slipped, 'us').kept, c.slip.kept[0]); assert.equal(total(a, 4, c.slip.kept[0]), c.slip.cost[0]); assert.ok(c.slip.cost[0] > c.slip.cost[1])
})
test('a GPA exactly on the minimum is kept', () => {
  const g = [L('A- B+ B B-'), L('B+'), L('B')]; assert.equal(yearsPaid({ award: 1, min: 3.17 }, g, 'us').kept, 3)
  assert.equal(yearsPaid({ award: 1, min: 3.18 }, g, 'us').kept, 1); assert.equal(gpa(g[0], 'us'), 3.175)
})
test('first check in year two ignores a bad first year', () => assert.equal(yearsPaid({ award: 1, min: 3, firstCheck: 2 }, [L('C'), L('A'), L('A')], 'us').kept, 3))
test('one bad check with a probation year is forgiven', () => {
  assert.equal(yearsPaid({ award: 1, min: 3, probation: true }, [L('B-'), L('A'), L('A'), L('A')], 'us').kept, 4)
  assert.equal(yearsPaid({ award: 1, min: 3, probation: true }, [L('C'), L('C'), L('A'), L('A')], 'us').kept, 2)
})
test('failed courses do not earn credits', () => {
  const a = { ...plain, cost: 40000, award: 15000, minCredits: 9 }, g = [L('A A A A'), L('A A A A'), L('A A A A'), L('A A A A')]
  assert.equal(yearsPaid(a, [L('A A F F'), ...g.slice(1)], 'us').kept, 1); assert.equal(yearsPaid(a, [L('A A A F'), ...g.slice(1)], 'us').kept, 4)
})
test('no condition, still cheaper after losing it, and a tie', () => {
  const g = Array(4).fill(L('B B'))
  assert.equal(compare([{ ...plain, cost: 20000 }, plain], g, 'us').kind, 'none')
  assert.equal(compare([{ ...plain, cost: 20000, award: 1000, min: 3 }, plain], g, 'us').kind, 'safe')
  assert.equal(compare([plain, plain], g, 'us').kind, 'tie')
})
test('a letter lower keeps the plus or minus, and stops at F', () => {
  const to = g => SCALES.us.grades[lower(SCALES.us.grades.findIndex(x => x[0] === g), 'us')][0]
  assert.deepEqual(['A', 'B+', 'C', 'C-', 'D', 'F'].map(to), ['B', 'C+', 'D', 'D-', 'F', 'F'])
})
test('when both offers have the same rule, the same slip costs both scholarships', () => {
  const g = Array(4).fill(L('A A- B+ B+ B B B B B- A-')), a = { cost: 45286, gift: 0, award: 19000, min: 3 }, b = { cost: 53232, gift: 0, award: 20000, min: 3 }
  assert.equal(compare([a, b], g, 'us').slip, null)
  assert.equal(compare([a, { ...b, min: 2.5 }], g, 'us').slip.count, 3)
})
test('twenty courses a year for five years is still quick', () => {
  const y = Array.from({ length: 20 }, (_, i) => ({ g: i % 7, credits: [1, 1.5, 2, 3, 4][i % 5] })), t = Date.now()
  compare([{ cost: 40000, gift: 0, award: 15000, min: 2.6, probation: true }, { cost: 35000, gift: 0, award: 5000, min: 2.5 }], Array(5).fill(y), 'us')
  const ms = Date.now() - t; console.log(`largest case took ${ms} ms`); assert.ok(ms < 3000)
})
test('the warning year is given once', () => {
  const g = [L('C'), L('A A'), L('F F F F'), L('A'), L('A')]
  assert.equal(yearsPaid({ award: 1, min: 3, probation: true }, g, 'us').kept, 3)
})
test('a price that only ties does not count as cheaper', () => {
  const g = Array(4).fill(L('A A A A'))
  assert.equal(compare([{ cost: 450000, gift: 0, award: 200000, min: 3 }, { cost: 300000, gift: 0, award: 0 }], g, 'us').needYears, 4)
})
