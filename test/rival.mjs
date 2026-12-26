// The smallest slip against a simple rival: how far the expected average is above the minimum. Plan and mark: docs/PLAN.md.
import { COLLEGES } from '../data/colleges.js'
import { SCALES, compare, gpa, lower, total, yearsPaid } from '../src/engine.js'
let seed = 27122026
const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const G = SCALES.us.grades, near = x => G.reduce((b, y, i) => Math.abs(y[1] - x) < Math.abs(G[b][1] - x) ? i : b, 0)
const C = COLLEGES.filter(c => !c.india).map(c => ({ ...c, gift: 0 })), all = []
for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) for (let k = 0; k < 100; k++) {
  const level = 2.6 + 1.3 * rnd(), p = rnd() / 2, offers = [C[i], C[j]]
  const hoped = Array.from({ length: 4 }, () => Array.from({ length: 10 }, () => ({ g: near(Math.min(4, level + (rnd() - 0.5) * 1.4)), credits: 3 })))
  const real = hoped.map(y => y.map(c => rnd() < p ? { ...c, g: lower(c.g, 'us') } : c))
  const got = compare(offers, hoped, 'us'), a = got.cheaper, cost = offers.map(o => total(o, 4, yearsPaid(o, real, 'us').kept))
  all.push({ flip: cost[a] > cost[1 - a], flips: got.kind === 'catch', ours: got.slip ? got.slip.count : Infinity, gap: offers[a].min ? gpa(hoped.flat(), 'us') - offers[a].min : Infinity })
}
const F = all.filter(x => x.flip), N = all.filter(x => !x.flip)
const score = k => { let s = 0; for (const f of F) for (const n of N) s += f[k] < n[k] ? 1 : f[k] === n[k] ? 0.5 : 0; return 100 * s / F.length / N.length }
for (const x of all) x.careful = x.flips ? x.gap : Infinity // added after the first run: also works out the prices if the scholarship is lost
const careful = score('careful')
const [ours, gap] = [score('ours'), score('gap')]
console.log(`${all.length} students, ${F.length} flipped.\nPrice only: 50.0%\nAverage above the minimum: ${gap.toFixed(1)}%\nSmallest slip: ${ours.toFixed(1)}%\nMark: ahead by 5 points. ${ours - gap >= 5 ? 'Met' : 'Missed'} (${(ours - gap).toFixed(1)}).\nAdded after the first run, a harder rival: the same average, but only when losing the scholarship would make that offer dearer: ${careful.toFixed(1)}%`)
