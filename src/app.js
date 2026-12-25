import { SCALES, compare, yearsPaid, total } from './engine.js'
import { COLLEGES } from '../data/colleges.js'
const $ = id => document.getElementById(id)
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(k => k != null)); return n }
const START = { us: 'A A- B+ B+ B B B B B- A-', ten: 'A+ A A B+ B+ A B+ A B B+' }
const FIELDS = [['name', 'College', 'text'], ['cost', 'Full cost a year', 'number'], ['gift', 'Grants you keep whatever happens, a year', 'number'], ['award', 'Scholarship that depends on grades, a year', 'number'], ['loan', 'Loans in the offer, a year', 'number']]
const blank = { name: '', cost: '', gift: 0, award: 0, loan: 0, min: '', minCredits: '', firstCheck: 1, probation: false }
const real = i => ({ ...blank, minCredits: '', ...COLLEGES[i] })
let s = { cur: '$', years: 4, scale: 'us', offers: [real(4), real(2)], text: Array(5).fill(START.us) }
let down = [], last = null

const money = n => (n < 0 ? '-' : '') + s.cur + Math.abs(Math.round(n)).toLocaleString(s.cur === '₹' ? 'en-IN' : 'en-US')
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`

function readGrades(text) {
  const out = [], list = SCALES[s.scale].grades
  for (const word of text.toUpperCase().split(/[\s,]+/).filter(Boolean)) {
    const [, g, c] = word.match(/^([A-Z][+-]?)(?:\*(\d+(?:\.5)?))?$/) || [], i = list.findIndex(x => x[0] === g), credits = c ? +c : 3
    if (i < 0) return { error: `"${word.slice(0, 12)}" isn't a grade here. Use ${list.map(x => x[0]).join(', ')}.` }
    if (!(credits > 0 && credits <= 20)) return { error: `Credits in "${word.slice(0, 12)}" should be between 0.5 and 20.` }
    out.push({ g: i, credits })
  }
  return !out.length ? { error: 'Type at least one grade.' } : out.length > 20 ? { error: 'Use 20 courses a year or fewer.' } : { list: out }
}
function readOffer(o, i) {
  const n = { name: o.name.trim() || `Offer ${i + 1}`, probation: !!o.probation, firstCheck: +o.firstCheck }
  for (const k of ['cost', 'gift', 'award', 'loan', 'min', 'minCredits']) {
    n[k] = o[k] === '' ? 0 : Number(o[k])
    if (!Number.isFinite(n[k]) || n[k] < 0 || n[k] > 1e9) return { error: 'Use numbers from 0 up to 1,000,000,000.', field: k }
  }
  if (!n.cost) return { error: 'Add the full cost for one year.', field: 'cost' }
  if (n.gift + n.award > n.cost) return { error: 'The grants and scholarship add up to more than the cost. Check the amounts.', field: 'award' }
  if (n.min > SCALES[s.scale].max) return { error: `The average you need can't be above ${SCALES[s.scale].max}.`, field: 'min' }
  if (n.minCredits > 80) return { error: 'Check the credits needed in a year.', field: 'minCredits' }
  return n
}

function drawOffers() {
  $('offers').replaceChildren(...s.offers.map((o, i) => {
    const input = (key, label, type, extra = {}) => {
      const f = el('input', { type, id: `${key}${i}`, value: o[key] ?? '', ...(type === 'number' ? { min: 0, step: 'any', inputMode: 'decimal' } : { maxLength: 40 }), ...extra })
      f.oninput = () => { o[key] = f.value; down = []; update() }
      return el('label', type === 'text' ? { className: 'wide' } : {}, label, f)
    }
    const pick = el('select', { id: `pick${i}` }, el('option', { value: '', textContent: 'Your own offer' }), ...COLLEGES.map((c, k) => el('option', { value: k, textContent: c.name, selected: c.name === o.name })))
    pick.onchange = () => { if (pick.value !== '' && (s.scale !== 'us' || s.cur !== '$')) { s.scale = 'us'; s.cur = '$'; s.text.fill(START.us); s.offers[1 - i] = real(pick.value === '4' ? 2 : 4) } s.offers[i] = pick.value === '' ? { ...blank } : real(+pick.value); down = []; draw() }
    const first = el('select', { id: `firstCheck${i}` }, ...[1, 2].map(y => el('option', { value: y, textContent: `After year ${y}`, selected: y === +o.firstCheck })))
    first.onchange = () => { o.firstCheck = +first.value; down = []; update() }
    const prob = el('input', { type: 'checkbox', id: `probation${i}`, checked: !!o.probation }); prob.onchange = () => { o.probation = prob.checked; down = []; update() }
    return el('fieldset', { className: 'offer' }, el('legend', { textContent: `Offer ${i + 1}` }),
      el('label', { className: 'wide' }, 'Fill in from a real college, or type your own', pick), ...FIELDS.map(f => input(...f)),
      el('div', { className: 'fine' }, el('b', { textContent: 'The fine print' }),
        input('min', 'Average you must keep', 'number'), input('minCredits', 'Credits to pass each year, if stated', 'number'),
        el('label', {}, 'First check', first), el('label', {}, 'One warning year before you lose it', prob)),
      el('p', { className: 'err', id: `err${i}`, hidden: true }))
  }))
}
function drawYears() {
  $('yearsList').replaceChildren(...Array.from({ length: s.years }, (_, y) => {
    const f = el('input', { id: `grades${y}`, value: s.text[y], autocomplete: 'off', maxLength: 200 })
    f.oninput = () => { s.text[y] = f.value; down = []; update() }
    return el('div', { className: 'year' }, el('label', {}, `Year ${y + 1}`, f), el('p', { className: 'err', id: `gerr${y}`, hidden: true }), el('div', { className: 'chips', id: `chips${y}` }), el('p', { className: 'check', id: `check${y}` }))
  }))
}
const fail = (id, text) => { $(id).hidden = !text; $(id).textContent = text || '' }

function sentence(r, o) {
  const a = o[r.cheaper], b = o[1 - r.cheaper], N = s.years, gap = money(r.gap)
  const big = (...k) => el('p', { className: 'big' }, ...k), mark = t => el('mark', { textContent: t })
  if (r.kind === 'tie') return [big(`Both cost ${money(r.full[0])} over ${N} years if you keep every scholarship.`)]
  if (r.kind === 'none') return [big(`${a.name} is ${gap} cheaper over ${N} years.`), el('p', { textContent: a.award ? 'You haven\'t added a rule for its scholarship. If the letter has one, put it in the fine print above.' : 'Its price doesn\'t depend on your grades, so there\'s no catch in the numbers you gave.' })]
  if (r.kind === 'safe') return [big(`${a.name} is ${gap} cheaper, and stays cheaper even if you lose the scholarship.`), el('p', { textContent: `Losing it at the first chance would bring ${a.name} to ${money(r.worst)}, still under ${b.name} at ${money(r.full[1 - r.cheaper])}.` })]
  const out = [], until = r.needYears >= N ? `all ${N} years` : `at least ${plural(r.needYears, 'year')}`
  if (!r.slip) out.push(big(`${a.name} is ${gap} cheaper, `, mark(a.min ? 'and no grade slip breaks the average rule.' : `if you keep the scholarship for ${until}.`)))
  else if (!r.slip.count) out.push(big(`${a.name} looks ${gap} cheaper. `, mark('The grades you expect already lose the scholarship.')))
  else out.push(big(`${a.name} is ${gap} cheaper, until `, mark(`${plural(r.slip.count, 'grade')} ${r.slip.count === 1 ? 'slips' : 'slip'} by one step.`)))
  if (r.slip) out.push(el('p', { textContent: `${r.slip.count ? 'Then' : 'With those grades,'} the scholarship ends after year ${r.lostAt} and ${a.name} costs ${money(r.after)}. That's ${money(r.after - r.full[1 - r.cheaper])} more than ${b.name}.` }))
  out.push(el('p', { textContent: `For ${a.name} to stay cheaper, the scholarship has to last ${until}.` }))
  if (r.fails) out.push(el('p', { textContent: r.fails.count ? `Failing ${plural(r.fails.count, 'course')} would also do it, by missing the ${a.minCredits} credits${a.probation ? ' two years running' : ' in a year'}.` : 'The courses you listed don\'t add up to the credits it needs.' }))
  return out
}
function bars(r, o) {
  if (r.kind === 'tie') return null
  const c = r.cheaper, a = o[c], N = s.years, other = r.full[1 - c], rows = [[`${o[1 - c].name}`, other, 'other']]
  const from = (a.firstCheck || 1) + (a.probation ? 1 : 0)
  rows.push([`${a.name}, scholarship kept`, r.full[c], ''])
  if (r.kind !== 'none') for (let k = N - 1; k >= from; k--) rows.push([`${a.name}, lost after year ${k}`, total(a, N, k), total(a, N, k) > other ? 'over' : ''])
  const max = Math.max(...rows.map(x => x[1]), 1)
  return el('div', { className: 'bars' }, el('p', { textContent: `Price over ${N} years. Yellow means it costs more than ${o[1 - c].name}.` }), ...rows.map(([t, v, k]) => { const f = el('div', { className: `fill ${k}` }); f.style.width = `${100 * v / max}%`; return el('div', { className: 'row' }, el('span', { textContent: t }), el('div', { className: 'track' }, f), el('span', { className: 'num', textContent: money(v) })) }))
}

function update() {
  let bad = false
  const offers = s.offers.map((o, i) => { const n = readOffer(o, i); fail(`err${i}`, n.error); document.querySelectorAll('.offer')[i].querySelectorAll('input').forEach(f => f.setAttribute('aria-invalid', f.id === n.field + i)); bad ||= !!n.error; return n })
  const grades = s.text.slice(0, s.years).map((t, y) => { const g = readGrades(t); fail(`gerr${y}`, g.error); $(`grades${y}`).setAttribute('aria-invalid', !!g.error); bad ||= !!g.error; return g.list })
  $('show').disabled = $('reset').disabled = bad
  if (bad) { last = null; $('result').replaceChildren(el('p', { className: 'big', textContent: 'Fix the part marked in red to see the answer.' })); $('live').hidden = true; for (let y = 0; y < s.years; y++) { $(`chips${y}`).replaceChildren(); $(`check${y}`).textContent = '' } return }
  const r = compare(offers, grades, s.scale); last = r
  const loans = offers.filter(o => o.loan).map(o => `${o.name} includes ${money(o.loan * s.years)} of loans over ${s.years} years.`)
  $('result').replaceChildren(...sentence(r, offers), ...[loans.length ? el('p', { textContent: `${loans.join(' ')} You pay that back, so it isn't taken off the price.` }) : null, bars(r, offers)].filter(Boolean))
  $('show').hidden = !(r.slip && r.slip.count)
  drawGrades(offers, grades, r)
}
function drawGrades(offers, grades, r) {
  const list = SCALES[s.scale].grades, c = r.kind === 'tie' ? 0 : r.cheaper, a = offers[c], b = offers[1 - c]
  const now = grades.map((y, i) => y.map((x, j) => ({ ...x, g: Math.min(list.length - 1, x.g + (down[i]?.[j] || 0)) })))
  const paid = yearsPaid(a, now, s.scale), cost = total(a, s.years, paid.kept), other = r.full[1 - c]
  now.forEach((y, i) => {
    $(`chips${i}`).replaceChildren(...y.map((x, j) => {
      const was = list[grades[i][j].g][0], is = list[x.g][0], b = el('button', { type: 'button', className: 'chip' + (was !== is ? ' down' : '') }, was !== is ? el('s', { textContent: was }) : null, is)
      b.setAttribute('aria-label', `Year ${i + 1}, course ${j + 1}: ${is}${was !== is ? `, was ${was}` : ''}. Drop one step.`)
      b.onclick = () => { (down[i] ||= [])[j] = (down[i][j] || 0) + 1; if (x.g < list.length - 1) { drawGrades(offers, grades, r); $(`chips${i}`).children[j].focus() } }
      return b
    }))
    const k = paid.checks.find(q => q.year === i + 1), e = $(`check${i}`)
    e.className = 'check' + (k && !k.ok ? ' no' : '')
    e.textContent = k ? `${a.name} checks here: average ${(Math.floor(k.gpa * 100 + 1e-6) / 100).toFixed(2)}${a.min ? `, needs ${a.min}` : ''}${a.minCredits ? `; ${k.credits} credits passed, needs ${a.minCredits}` : ''}. ${k.ok ? 'Kept.' : k.warning ? 'Missed, so next year is a warning year.' : 'Lost.'}` : i === s.years - 1 ? 'Last year. Nothing left to renew.' : a.award && paid.kept <= i ? 'The scholarship has already gone.' : 'No check this year.'
  })
  const gone = paid.kept < s.years, n = down.flat().reduce((t, x) => t + (x || 0), 0)
  $('live').hidden = false; $('live').className = 'live' + (cost > other ? ' lost' : '')
  $('live').textContent = `${n ? `After ${plural(n, 'step')} down` : 'With these grades'}: ${a.name} costs ${money(cost)}${gone ? `, because the scholarship ends after year ${paid.kept}` : ''}. ${cost > other ? `${b.name} is now ${money(cost - other)} cheaper.` : cost === other ? 'Both cost the same.' : `That's ${money(other - cost)} less than ${b.name}.`}`
}
function draw() { $('cur').value = s.cur; $('years').value = s.years; $('scale').value = s.scale; drawOffers(); drawYears(); update() }

$('scale').append(...Object.entries(SCALES).map(([k, v]) => el('option', { value: k, textContent: v.name })))
$('cur').oninput = e => { s.cur = e.target.value; update() }
$('years').onchange = e => { s.years = +e.target.value; down = []; draw() }
$('scale').onchange = e => { s.scale = e.target.value; s.text.fill(START[s.scale]); s.offers.forEach(o => { if (o.min !== '') o.min = s.scale === 'us' ? 3 : 7 }); down = []; draw() }
$('rupee').onclick = () => { s = { cur: '₹', years: 4, scale: 'ten', text: Array(5).fill(START.ten), offers: [{ ...blank, name: 'Example College A', cost: 450000, award: 200000, min: 7 }, { ...blank, name: 'Example College B', cost: 300000 }] }; down = []; draw() }
$('show').onclick = () => { down = last.slip.down.map(y => [...y]); update(); $('live').scrollIntoView({ block: 'center' }) }
$('reset').onclick = () => { down = []; update() }
$('sources').append(el('p', { textContent: 'We read these on 25 December 2026. Costs are for a student from another state and cover tuition, fees, housing and food. Each scholarship is the largest fixed yearly amount on the page, and most students won\'t qualify for it.' }), el('ul', {}, ...COLLEGES.map(c => el('li', {}, `${c.name}, ${c.scholarship}: $${c.award.toLocaleString('en-US')} a year. ${c.rule} Cost $${c.cost.toLocaleString('en-US')} (${c.costYear}). ${c.note || ''} `, el('a', { href: c.source, textContent: 'Scholarship page' }), ', ', el('a', { href: c.costSource, textContent: 'cost page' })))))
draw()
