// Pass mark 2. Offers are drawn from ranges fixed before the first run. Seed fixed at 1. Not tuned afterwards.
// Each offer: yearly cost, gift aid that stays, scholarship with a condition checked after each year, once lost never regained.
let seed = 1; const r = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32 }
const pick = (a, b, step = 500) => a + step * Math.floor(r() * ((b - a) / step + 1))
const price = (o, p) => 4 * (o.cost - o.gift) - o.cond * (1 + p + p * p + p ** 3) // p: chance of keeping it at each yearly check
// The chance at which a (condition) costs the same as b (no condition), or null if one is always cheaper.
const tip = (a, b) => { const f = p => price(a, p) - price(b, 1); if (f(0) <= 0 || f(1) >= 0) return null; let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; f(m) > 0 ? lo = m : hi = m } return hi }
const rows = []
for (let i = 0; i < 24; i++) {
  const a = { cost: pick(28000, 60000), gift: pick(0, 8000), cond: pick(5000, 25000) }
  const b = { cost: pick(24000, 50000), gift: pick(0, 15000), cond: 0 }
  rows.push({ a, b, tip: tip(a, b) })
}
const flips = rows.filter(x => x.tip !== null)
console.log('pairs', rows.length, '| condition can flip the choice', flips.length, (100 * flips.length / rows.length).toFixed(0) + '%', '| pass mark 30%')
console.log('tipping points', flips.map(x => Math.round(100 * x.tip) + '%').join(' '))
console.log('A cheaper if the scholarship is kept all four years:', rows.filter(x => price(x.a, 1) < price(x.b, 1)).length)
