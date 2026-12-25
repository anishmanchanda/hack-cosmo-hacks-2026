import test from 'node:test'
import assert from 'node:assert/strict'
import { SCALES, compare, yearsPaid, total, gpa } from '../src/engine.js'
let seed = 7; const r = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n }
const L = (s, credits = 3) => s.split(' ').map(x => ({ g: SCALES.us.grades.findIndex(y => y[0] === x), credits }))
const plain = { cost: 30000, gift: 0, award: 0 }

test('smallest slip matches trying every combination, 1,000 random cases with a catch', () => {
  let catches = 0, withProbation = 0
  for (let n = 0; n < 20000 && catches < 1000; n++) {
    const scale = r(2) ? 'us' : 'ten', last = SCALES[scale].grades.length - 1, N = 3 + r(2)
    const grades = Array.from({ length: N }, (_, y) => Array.from({ length: N === 3 && y < 2 ? 1 + r(2) : 1 }, () => ({ g: r(last), credits: [1.5, 2, 3, 4][r(4)] })))
    const a = { cost: 30000 + r(9) * 1000, gift: 0, award: 6000 + r(9) * 1000, min: (scale === 'us' ? 2 : 5) + r(16) / 10, firstCheck: 1 + r(2), probation: !!r(2) }
    const b = { ...plain, cost: 26000 + r(9) * 1000 }
    const got = compare([a, b], grades, scale)
    if (got.kind !== 'catch' || got.cheaper !== 0) continue
    catches++; withProbation += a.probation
    const flat = grades.slice(0, -1).flat(); let best = Infinity
    const walk = (i, steps, now) => {
      if (steps >= best) return
      if (i === flat.length) {
        let k = 0; const g = grades.map((y, yi) => yi === N - 1 ? y : y.map(c => ({ ...c, g: now[k++] })))
        if (total(a, N, yearsPaid(a, g, scale).kept) > total(b, N)) best = steps
        return
      }
      for (let g = flat[i].g; g <= last; g++) walk(i + 1, steps + g - flat[i].g, [...now, g])
    }
    walk(0, 0, [])
    assert.equal(got.slip ? got.slip.count : Infinity, best, JSON.stringify({ a, b, grades, scale }))
  }
  console.log(`compared ${catches} cases with a catch, ${withProbation} of them with a probation year`)
  assert.ok(catches === 1000 && withProbation >= 100)
})
test('the slip shown really does lose the scholarship', () => {
  const a = { cost: 40000, gift: 0, award: 15000, min: 3, minCredits: 0 }, g = [L('A B B C+'), L('B B B B'), L('B B B B'), L('B B B B')]
  const c = compare([a, plain], g, 'us'), slipped = g.map((y, i) => y.map((x, j) => ({ ...x, g: x.g + (c.slip.down[i]?.[j] || 0) })))
  assert.equal(yearsPaid(a, slipped, 'us').kept, c.lostAt); assert.equal(total(a, 4, c.lostAt), c.after)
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
  assert.equal(yearsPaid(a, [L('A A F F'), ...g.slice(1)], 'us').kept, 1); assert.equal(compare([a, plain], g, 'us').fails.count, 2)
})
test('no condition, still cheaper after losing it, and a tie', () => {
  const g = Array(4).fill(L('B B'))
  assert.equal(compare([{ ...plain, cost: 20000 }, plain], g, 'us').kind, 'none')
  assert.equal(compare([{ ...plain, cost: 20000, award: 1000, min: 3 }, plain], g, 'us').kind, 'safe')
  assert.equal(compare([plain, plain], g, 'us').kind, 'tie')
})
