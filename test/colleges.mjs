// Every pair of the seven colleges. Does losing the cheaper one's scholarship at its first check make it the dearer one?
import { COLLEGES as C } from '../data/colleges.js'
import { total } from '../src/engine.js'
let pairs = 0, flips = []
for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
  pairs++; const [x, y] = [C[i], C[j]].map(c => ({ ...c, gift: 0 })).sort((p, q) => total(p, 4) - total(q, 4))
  const lost = total(x, 4, x.firstCheck + (x.probation ? 1 : 0))
  if (lost > total(y, 4)) flips.push(`${x.name} is $${(total(y, 4) - total(x, 4)).toLocaleString('en-US')} cheaper than ${y.name}, or $${(lost - total(y, 4)).toLocaleString('en-US')} dearer after losing it`)
}
console.log(`${flips.length} of ${pairs} pairs flip (${Math.round(100 * flips.length / pairs)}%). Pass mark: 30%.`); flips.forEach(f => console.log('- ' + f))
C.forEach(c => console.log(`${c.name}: four years $${total({ ...c, gift: 0 }, 4).toLocaleString('en-US')}`))
