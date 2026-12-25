// Every pair of the seven US colleges. Does losing the cheaper one's scholarship at its first check make it the dearer one?
import { COLLEGES } from '../data/colleges.js'
import { SCALES, compare, total } from '../src/engine.js'
const START = 'A A- B+ B+ B B B B B- A-'.split(' ').map(x => ({ g: SCALES.us.grades.findIndex(y => y[0] === x), credits: 3 }))
const C = COLLEGES.filter(c => !c.india)
let pairs = 0, flips = [], slips = []
for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
  pairs++; const [x, y] = [C[i], C[j]].map(c => ({ ...c, gift: 0 })).sort((p, q) => total(p, 4) - total(q, 4))
  const got = compare([x, y], Array(4).fill(START), 'us'); if (got.slip) slips.push(`${x.name} against ${y.name}: ${got.slip.count} courses one letter lower`)
  const lost = total(x, 4, x.firstCheck + (x.probation ? 1 : 0))
  if (lost > total(y, 4)) flips.push(`${x.name} is $${(total(y, 4) - total(x, 4)).toLocaleString('en-US')} cheaper than ${y.name}, or $${(lost - total(y, 4)).toLocaleString('en-US')} dearer after losing it`)
}
console.log(`${flips.length} of ${pairs} pairs flip (${Math.round(100 * flips.length / pairs)}%) if only the cheaper college's scholarship is lost at its first check. Pass mark: 30%.`); flips.forEach(f => console.log('- ' + f))
C.forEach(c => console.log(`${c.name}: four years $${total({ ...c, gift: 0 }, 4).toLocaleString('en-US')}`))
console.log(`\n${slips.length} of ${pairs} pairs flip when the same grades count at both colleges, starting from the page's example grades (3.27 average):`); slips.forEach(f => console.log('- ' + f))
const ten = 'O O A+ A+ A+ A+ A A+ A+ A'.split(' ').map(x => ({ g: SCALES.ten.grades.findIndex(y => y[0] === x), credits: 3 }))
const [bml, ben] = COLLEGES.filter(c => c.india).map(c => ({ ...c, gift: 0 })), r = compare([bml, ben], Array(4).fill(ten), 'ten'), rs = n => 'Rs ' + n.toLocaleString('en-IN')
// The yearly fees both colleges publish. Bennett says its hostel fee can rise by up to 7% a year.
const add = a => a.reduce((t, x) => t + x, 0), bmlTuition = [420000, 432000, 445000, 458000], bmlHostel = add([240000, 252000, 264600, 277830])
const benHalf = add([380000, 390000, 400000, 400000]) / 2, benHostel = g => Math.round(add([0, 1, 2, 3].map(y => 170000 * g ** y)))
const kept = bmlHostel, lost = bmlHostel + add(bmlTuition.slice(1)), low = benHalf + benHostel(1), high = benHalf + benHostel(1.07)
if (!(kept < low && lost > high)) throw Error('rising fees change the answer')
console.log(`\nIndia, with each year's published fees: BML Munjal ${rs(kept)} with the scholarship kept, ${rs(lost)} if lost after year 1. Bennett ${rs(low)} to ${rs(high)} with its scholarship kept.`)
console.log(`\nIndia, from a 9.0 average: ${bml.name} is ${rs(r.gap)} cheaper than ${ben.name}, until ${r.slip.count} courses come in one letter lower. Then it costs ${rs(r.slip.cost[0] - r.slip.cost[1])} more.`)
