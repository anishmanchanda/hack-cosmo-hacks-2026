import { SCALES, compare, yearsPaid, total, lower, hasRule } from './engine.js'
import { COLLEGES } from '../data/colleges.js'
import { readLetter } from './letter.js'
import { LETTERS } from '../test/letters.js'
const $ = id => document.getElementById(id)
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(k => k != null)); return n }
const START = { us: 'A A- B+ B+ B B B B B- A-', ten: 'O O A+ A+ A+ A+ A A+ A+ A' }
const FIELDS = [['name', 'College', 'text'], ['cost', 'Full cost a year', 'number'], ['gift', 'Grants you keep whatever happens, a year', 'number'], ['award', 'Scholarship that depends on grades, a year', 'number'], ['loan', 'Loans in the offer, a year', 'number']]
const blank = { name: '', cost: '', gift: 0, award: 0, loan: 0, min: '', minCredits: '', firstCheck: 1, probation: false }
const real = i => ({ ...blank, minCredits: '', ...COLLEGES[i] })
const partner = i => COLLEGES[i].india ? (i === 7 ? 8 : 7) : i === 4 ? 1 : 4
const home = i => COLLEGES[i].india ? { cur: '₹', scale: 'ten' } : { cur: '$', scale: 'us' }
let s = { cur: '$', years: 4, scale: 'us', offers: [real(4), real(1)], text: Array(5).fill(START.us) }
let down = [], last = null, timer
const saved = {} // grades typed for the scale not in use
const later = () => { clearTimeout(timer); timer = setTimeout(update, 120) }

const money = n => (n < 0 ? '-' : '') + s.cur + Math.abs(Math.round(n)).toLocaleString(s.cur === '₹' ? 'en-IN' : 'en-US')
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`

function readGrades(text) {
  const out = [], list = SCALES[s.scale].grades
  for (const word of text.toUpperCase().split(/[\s,]+/).filter(Boolean)) {
    const [, g, c] = word.match(/^([A-Z][+-]?)(?:\*(\d+(?:\.[05])?))?$/) || [], i = list.findIndex(x => x[0] === g), credits = c ? +c : 3
    if (i < 0) return { error: `"${word.slice(0, 12)}" isn't a grade here. Use ${list.map(x => x[0]).join(', ')}.` }
    if (!(credits > 0 && credits <= 20)) return { error: `Credits in "${word.slice(0, 12)}" should be between 0.5 and 20.` }
    out.push({ g: i, credits })
  }
  return !out.length ? { error: 'Type at least one grade.' } : out.length > 20 ? { error: 'Use 20 courses a year or fewer.' } : { list: out }
}
function readOffer(o, i) {
  const n = { name: o.name.trim() || `Offer ${i + 1}`, probation: !!o.probation, firstCheck: +o.firstCheck, unsure: !!o.read && o.award === '' }
  for (const k of ['cost', 'gift', 'award', 'loan', 'min', 'minCredits']) {
    n[k] = o[k] === '' ? 0 : Number(o[k])
    if (!Number.isFinite(n[k]) || n[k] < 0 || n[k] > 1e9) return { error: 'Use numbers from 0 up to 1,000,000,000.', field: k }
  }
  for (const k of ['cost', 'gift', 'award', 'loan']) n[k] = Math.round(n[k])
  if (Math.abs(n.min * 100 - Math.round(n.min * 100)) > 1e-6) return { error: 'Use at most two decimals for the average.', field: 'min' }
  const cur = /^(rs\.?|inr)$/i.test(s.cur.trim()) ? '₹' : /^usd?\$?$/i.test(s.cur.trim()) ? '$' : s.cur.trim()
  if (o.read?.cur && o.read.cur !== cur) return { error: `This letter uses ${o.read.cur}, but the page is set to ${s.cur || 'no currency'}. Nothing is converted. Change the currency at the top, and make sure both offers use it.` }
  if (!n.cost) return { error: 'Add the full cost for one year.', field: 'cost' }
  if (n.gift + n.award > n.cost) return { error: 'The grants and scholarship add up to more than the cost. Check the amounts.', field: 'award' }
  if (n.min > SCALES[s.scale].max) return { error: `The average you need can't be above ${SCALES[s.scale].max}.`, field: 'min' }
  if (n.minCredits > 80) return { error: 'Check the credits needed in a year.', field: 'minCredits' }
  return n
}

// What the letter reader found for a field, in the letter's own words, or why it is empty.
const LABEL = { cost: 'full cost', gift: 'grants', award: 'scholarship that depends on grades', loan: 'loans', min: 'average', minCredits: 'credits a year', firstCheck: 'first check', probation: 'warning year' }
function source(o, k, i) {
  const f = o.read?.found[k]; if (!f) return null
  const p = el('p', { className: 'from' + (f.value === null ? ' none' : ''), id: `from-${k}${i}` })
  if (o.changed?.[k]) p.textContent = 'You changed this, so it no longer comes from the letter.'
  else p.append(f.value === null ? f.why : f.quotes.length > 1 && ['gift', 'award', 'loan'].includes(k) ? 'Added up from: ' : 'From the letter: ', ...f.quotes.map(q => el('q', { textContent: q })), f.doubled ? ' Doubled, because it says per semester.' : '')
  return p
}
const changed = (o, k, i) => { if (!o.read) return; (o.changed ||= {})[k] = true; $(`from-${k}${i}`)?.replaceWith(source(o, k, i)) }
function readInto(i, text) {
  const read = readLetter(text), o = { ...blank, read, letter: text }
  for (const k in read.found) o[k] = read.found[k].value ?? (k === 'probation' ? false : '')
  s.offers[i] = o; down = []; draw(); $(`said${i}`).focus()
}
function paste(o, i) {
  const box = el('textarea', { id: `letter${i}`, rows: 6, maxLength: 50000, value: o.letter || '' })
  const go = el('button', { type: 'button', textContent: 'Fill in what it says' }), sample = el('button', { type: 'button', className: 'quiet', textContent: 'Try a made-up letter' })
  const said = el('p', { id: `said${i}`, tabIndex: -1, className: 'said' })
  go.onclick = () => { if (box.value.trim()) return readInto(i, box.value); said.textContent = 'Paste the text of the letter first.' }
  sample.onclick = () => readInto(i, LETTERS[i].text)
  if (o.read) { const all = Object.values(o.read.found), n = all.filter(f => f.value !== null).length; said.textContent = `Filled in ${n} of ${all.length}. Check each one against the letter.${n < all.length ? ' The rest are empty because the letter doesn\'t say, or isn\'t clear.' : ''}` }
  return el('details', { className: 'paste', open: !!o.read }, el('summary', { textContent: 'Paste your offer letter' }), el('label', { className: 'wide' }, 'The text of the letter. This replaces the offer below.', box), el('div', { className: 'settings' }, go, sample), said,
    o.read?.notes.length ? el('ul', { className: 'notes' }, ...o.read.notes.map(n => el('li', {}, n.text + ': ', el('q', { textContent: n.quote })))) : null)
}
// Things a pasted letter left open that could change the answer.
const open = () => s.offers.flatMap((o, i) => {
  if (!o.read) return []
  const who = o.name.trim() || `Offer ${i + 1}`, zero = ['gift', 'award'].filter(k => o[k] === ''), rule = o.award ? ['min', 'minCredits'].filter(k => o[k] === '') : [], out = []
  if (zero.length) out.push(`${who}: the ${zero.map(k => LABEL[k]).join(' and the ')} ${zero.length > 1 ? 'are' : 'is'} empty and counted as 0, so the price may be wrong. Type the figure if you know it.`.replace('grants is', 'grants are'))
  o.read.notes.filter(n => n.matters).forEach(n => out.push(`${who}: "${n.quote}" isn't counted, because the letter gives no rule for it. If you keep it whatever happens, add it to the grants.`))
  if (rule.length) out.push(`${who}: no ${rule.map(k => LABEL[k]).join(' or ')} rule is used, because that is empty.`)
  if (o.award && o.firstCheck === '') out.push(`${who}: the first check isn't filled in, so we use the end of year 1.`)
  if (s.scale === 'ten' && o.min && +o.min <= 4) out.push(`${who}: an average of ${o.min} looks like the 4-point scale, but this page is set to 10 points.`)
  return out
})

function drawOffers() {
  $('offers').replaceChildren(...s.offers.map((o, i) => {
    const input = (key, label, type, extra = {}) => {
      const f = el('input', { type, id: `${key}${i}`, value: o[key] ?? '', ...(type === 'number' ? { min: 0, step: 'any', inputMode: 'decimal' } : { maxLength: 40 }), ...extra })
      f.setAttribute('aria-describedby', `err${i} from-${key}${i}`)
      f.oninput = () => { o[key] = f.validity.badInput ? 'x' : f.value; changed(o, key, i); down = []; later() }
      const row = el('label', type === 'text' ? { className: 'wide' } : {}, label, f), from = source(o, key, i)
      return from ? el('div', {}, row, from) : row
    }
    const pick = el('select', { id: `pick${i}` }, el('option', { value: '', textContent: 'Your own offer' }), ...[['India', true], ['United States', false]].map(([label, india]) => el('optgroup', { label }, ...COLLEGES.map((c, k) => !!c.india === india ? el('option', { value: k, textContent: c.name, selected: c.name === o.name }) : null))))
    pick.onchange = () => {
      const k = +pick.value, to = pick.value === '' ? s : home(k)
      if (s.scale !== to.scale || s.cur !== to.cur) {
        if (!confirm(`${COLLEGES[k].name} uses ${to.cur} and ${SCALES[to.scale].name}. This will replace your other offer and your grades.`)) return draw()
        s.scale = to.scale; s.cur = to.cur; s.text = Array(5).fill(START[to.scale]); s.offers[1 - i] = real(partner(k))
      }
      s.offers[i] = pick.value === '' ? { ...blank } : real(k); down = []; draw(); $(`pick${i}`).focus()
    }
    const first = el('select', { id: `firstCheck${i}` }, o.read ? el('option', { value: '', textContent: 'Not stated', selected: !o.firstCheck }) : null, ...[1, 2].map(y => el('option', { value: y, textContent: `After year ${y}`, selected: y === +o.firstCheck })))
    first.onchange = () => { o.firstCheck = first.value && +first.value; changed(o, 'firstCheck', i); down = []; update() }
    const prob = el('input', { type: 'checkbox', id: `probation${i}`, checked: !!o.probation }); prob.onchange = () => { o.probation = prob.checked; changed(o, 'probation', i); down = []; update() }
    return el('fieldset', { className: 'offer' }, el('legend', { textContent: `Offer ${i + 1}` }), paste(o, i),
      el('label', { className: 'wide' }, 'Fill in from a real college, or type your own', pick), ...FIELDS.map(f => input(...f)),
      el('div', { className: 'fine' }, el('b', { textContent: 'The fine print' }),
        input('min', 'Average you must keep', 'number'), input('minCredits', 'Credits to pass each year, if stated', 'number'),
        el('label', {}, 'First check', first), source(o, 'firstCheck', i), el('label', {}, 'One warning year before you lose it', prob), source(o, 'probation', i)),
      el('p', { className: 'err', id: `err${i}`, hidden: true }))
  }))
}
function drawYears() {
  $('yearsList').replaceChildren(...Array.from({ length: s.years }, (_, y) => {
    const f = el('input', { id: `grades${y}`, value: s.text[y], autocomplete: 'off', maxLength: 200 })
    f.setAttribute('aria-describedby', `gerr${y}`)
    f.oninput = () => { s.text[y] = f.value; down = []; later() }
    return el('div', { className: 'year' }, el('label', {}, `Year ${y + 1}`, f), el('p', { className: 'err', id: `gerr${y}`, hidden: true }), el('div', { className: 'chips', id: `chips${y}` }), el('div', { id: `check${y}` }))
  }))
}
const fail = (id, text) => { $(id).hidden = !text; $(id).textContent = text || '' }

function sentence(r, o) {
  const a = o[r.cheaper], b = o[1 - r.cheaper], N = s.years, gap = money(r.gap)
  const big = (...k) => el('p', { className: 'big' }, ...k), mark = t => el('mark', { textContent: t })
  if (r.kind === 'tie') return [big(`Both cost ${money(r.full[0])} over ${N} years if you keep every scholarship.`)]
  if (r.kind === 'none') return [big(`${a.name} is ${gap} cheaper over ${N} years.`), el('p', { textContent: a.unsure ? 'The scholarship is empty, so we can\'t tell if this price depends on your grades. Fill it in above to check.' : a.award ? 'You haven\'t added a rule for its scholarship. If the letter has one, put it in the fine print above.' : 'Its price doesn\'t depend on your grades, so there\'s no catch in the numbers you gave.' })]
  if (r.kind === 'safe' && r.worst === r.full[r.cheaper]) return [big(`${a.name} is ${gap} cheaper over ${N} years.`), el('p', { textContent: `Under this rule, the scholarship can't be lost within ${N} years.` })]
  if (r.kind === 'safe') return [big(`${a.name} is ${gap} cheaper, and never costs more even if you lose the scholarship.`), el('p', { textContent: `Losing it at the first chance would bring ${a.name} to ${money(r.worst)}. ${b.name} costs ${money(r.full[1 - r.cheaper])}.` })]
  const out = [], until = r.needYears >= N ? `all ${N} years` : `at least ${plural(r.needYears, 'year')}`
  const both = hasRule(b)
  if (!r.slip) out.push(big(`${a.name} is ${gap} cheaper, `, mark('and dropping any of these courses by one letter doesn\'t change that.')), el('p', { textContent: both ? `That counts both scholarships, because the same grades are used at ${b.name}. Bigger drops could still change it, so try some below.` : 'Even with every course one letter lower, the scholarship lasts long enough. Bigger drops could still change it.' }))
  else {
    out.push(r.slip.count ? big(`${a.name} is ${gap} cheaper, until `, mark(`${plural(r.slip.count, 'course')} ${r.slip.count === 1 ? 'comes' : 'come'} in one letter lower.`)) : big(`${a.name} looks ${gap} cheaper if every scholarship lasts. `, mark('The grades you expect make it the dearer one.')))
    const bLost = r.slip.kept[1 - r.cheaper] < N
    out.push(el('p', { textContent: `${r.slip.count ? 'Then' : 'With those grades,'} its scholarship ends after year ${r.slip.kept[r.cheaper]} and ${a.name} costs ${money(r.slip.cost[r.cheaper])}. That's ${money(r.slip.cost[r.cheaper] - r.slip.cost[1 - r.cheaper])} more than ${b.name}${bLost ? `, even though that scholarship would end after year ${r.slip.kept[1 - r.cheaper]}` : ''}.` }))
  }
  out.push(el('p', { textContent: `${a.name} only stays cheaper if its scholarship lasts ${until}${both ? `, counting on the one at ${b.name} lasting too` : ''}.` }))
  return out
}
function bars(r, o) {
  if (r.kind === 'tie') return null
  const c = r.cheaper, a = o[c], N = s.years, other = r.full[1 - c], rows = [[`${o[1 - c].name}`, other, 'other']]
  const from = (a.firstCheck || 1) + (a.probation ? 1 : 0)
  rows.push([`${a.name}, scholarship kept`, r.full[c], ''])
  if (r.kind !== 'none') for (let k = N - 1; k >= from; k--) rows.push([`${a.name}, lost after year ${k}${total(a, N, k) > other ? ' (costs more)' : ''}`, total(a, N, k), total(a, N, k) > other ? 'over' : ''])
  const max = Math.max(...rows.map(x => x[1]), 1)
  return el('div', { className: 'bars' }, el('p', { textContent: `Price over ${N} years. Yellow means it costs more than ${o[1 - c].name}${hasRule(o[1 - c]) ? ' with its scholarship kept' : ''}.` }), ...rows.map(([t, v, k]) => { const f = el('div', { className: `fill ${k}` }); f.style.width = `${100 * v / max}%`; return el('div', { className: 'row' }, el('span', { textContent: t }), el('div', { className: 'track' }, f), el('span', { className: 'num', textContent: money(v) })) }))
}

function update() {
  let bad = false
  const offers = s.offers.map((o, i) => { const n = readOffer(o, i); fail(`err${i}`, n.error); document.querySelectorAll('.offer')[i].querySelectorAll('input').forEach(f => f.setAttribute('aria-invalid', f.id === n.field + i)); bad ||= !!n.error; return n })
  const grades = s.text.slice(0, s.years).map((t, y) => { const g = readGrades(t); fail(`gerr${y}`, g.error); $(`grades${y}`).setAttribute('aria-invalid', !!g.error); bad ||= !!g.error; return g.list })
  $('show').disabled = $('reset').disabled = bad
  if (bad) { last = null; $('result').replaceChildren(el('p', { className: 'big', textContent: 'Fix the part marked in red to see the answer.' })); $('live').hidden = true; for (let y = 0; y < s.years; y++) { $(`chips${y}`).replaceChildren(); $(`check${y}`).textContent = '' } return }
  const r = compare(offers, grades, s.scale); last = r
  const loans = offers.filter(o => o.loan).map(o => `${o.name} includes ${money(o.loan * s.years)} of loans over ${s.years} years.`)
  $('result').replaceChildren(...sentence(r, offers), ...open().map(t => el('p', { className: 'open', textContent: t })), ...[loans.length ? el('p', { textContent: `${loans.join(' ')} You pay that back, so it isn't taken off the price.` }) : null, bars(r, offers)].filter(Boolean))
  $('show').hidden = !(r.slip && r.slip.count)
  drawGrades(offers, grades, r)
}
function drawGrades(offers, grades, r) {
  const list = SCALES[s.scale].grades, c = r.kind === 'tie' ? 0 : r.cheaper, a = offers[c], b = offers[1 - c]
  const now = grades.map((y, i) => y.map((x, j) => ({ ...x, g: Array(down[i]?.[j] || 0).fill().reduce(g => lower(g, s.scale), x.g) })))
  const paid = yearsPaid(a, now, s.scale), cost = total(a, s.years, paid.kept), paidB = yearsPaid(b, now, s.scale), other = total(b, s.years, paidB.kept)
  now.forEach((y, i) => {
    $(`chips${i}`).replaceChildren(...y.map((x, j) => {
      const was = list[grades[i][j].g][0], is = list[x.g][0], b = el('button', { type: 'button', className: 'chip' + (was !== is ? ' down' : '') }, was !== is ? el('s', { textContent: was }) : null, is)
      b.setAttribute('aria-label', `Year ${i + 1}, course ${j + 1}: ${is}${was !== is ? `, was ${was}` : ''}. ${x.g < list.length - 1 ? 'Make it one letter lower.' : was !== is ? `Put it back to ${was}.` : 'Already the lowest grade.'}`)
      b.onclick = () => { (down[i] ||= [])[j] = x.g < list.length - 1 ? (down[i][j] || 0) + 1 : 0; drawGrades(offers, grades, r); $(`chips${i}`).children[j].focus() }
      return b
    }))
    const lines = [[a, paid], [b, paidB]].filter(([o]) => hasRule(o)).map(([o, p]) => {
      const k = p.checks.find(q => q.year === i + 1), text = k ? `average ${(Math.floor(k.gpa * 100 + 1e-6) / 100).toFixed(2)}${o.min ? `, needs ${o.min}` : ''}${o.minCredits ? `; ${k.credits} credits passed, needs ${o.minCredits}` : ''}. ${k.ok ? 'Kept.' : k.warning ? 'Missed, so next year is a warning year.' : 'Lost.'}` : p.kept <= i ? 'scholarship already gone.' : i === s.years - 1 ? 'last year, nothing left to renew.' : 'no check this year.'
      return el('p', { className: 'check' + (k && !k.ok ? ' no' : ''), textContent: `${o.name}: ${text}` })
    })
    $(`check${i}`).replaceChildren(...lines)
  })
  const n = down.flat().filter(Boolean).length
  $('live').hidden = false; $('live').className = 'live' + (cost > other ? ' lost' : '')
  const says = (o, p, v) => `${o.name} costs ${money(v)}${p.kept < s.years ? ` (scholarship ends after year ${p.kept})` : ''}`
  $('live').textContent = `${n ? `With ${plural(n, 'course')} lower` : 'With these grades'}, ${says(a, paid, cost)} and ${says(b, paidB, other)}. ${cost === other ? 'They cost the same.' : `${cost > other ? b.name : a.name} is ${money(Math.abs(cost - other))} cheaper.`}`
}
function draw() { $('cur').value = s.cur; $('years').value = s.years; $('scale').value = s.scale; drawOffers(); drawYears(); update() }

$('scale').append(...Object.entries(SCALES).map(([k, v]) => el('option', { value: k, textContent: v.name })))
$('cur').oninput = e => { s.cur = e.target.value; later() }
$('years').onchange = e => { s.years = +e.target.value; down = []; draw() }
$('scale').onchange = e => { saved[s.scale] = { text: s.text, min: s.offers.map(o => [o.name, o.min]) }; s.scale = e.target.value
  const old = saved[s.scale]; s.text = old ? old.text : Array(5).fill(START[s.scale])
  s.offers.forEach((o, i) => { if (o.read) return; if (old?.min[i][0] === o.name) o.min = old.min[i][1]; else if (o.min !== '') o.min = s.scale === 'us' ? 3 : 7 }); down = []; draw() }
$('rupee').onclick = () => { s = { cur: '₹', years: 4, scale: 'ten', text: Array(5).fill(START.ten), offers: [real(7), real(8)] }; down = []; draw() }
$('show').onclick = () => { down = []; last.slip.courses.forEach(c => { (down[c.year] ||= [])[c.course] = 1 }); update(); $('live').scrollIntoView({ block: 'center' }) }
$('reset').onclick = () => { down = []; update() }
const tag = (c, n) => c.india ? '₹' + n.toLocaleString('en-IN') : '$' + n.toLocaleString('en-US')
$('sources').append(el('p', { textContent: 'We read these on 25 December 2026. US costs are for a student from another state and cover tuition, fees, housing and food. Each US scholarship is the largest fixed yearly amount on the page. Indian costs are first-year B.Tech CSE tuition and a triple hostel room, without one-time fees. We didn\'t find a separate food cost, so ask about it. Fees rise each year at both Indian colleges, and we use the first-year fees for every year. Most students won\'t qualify for these scholarships.' }), el('ul', {}, ...COLLEGES.map(c => el('li', {}, `${c.name}, ${c.scholarship}: ${tag(c, c.award)} a year. ${c.rule} Cost ${tag(c, c.cost)} (${c.costYear}). ${c.note || ''} `, el('a', { href: c.source, textContent: 'Scholarship page' }), ', ', el('a', { href: c.costSource, textContent: 'cost page' })))))
draw()
