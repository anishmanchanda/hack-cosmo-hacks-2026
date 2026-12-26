// Reads pasted offer-letter text with plain rules. When the words aren't clear it leaves the field empty and says why.
// Every quote is an exact piece of the pasted text.
const MONEY = /(₹|\$|£|€|\bRs\.?|\bINR|\bUSD)\s*(\d[\d,]*(?:\.\d+)?)/gi
const NAME = /(?:[A-Z][\w'’.-]*[ \t]+)+(?:Scholarship|Award|Grant|Fellowship|Bursary|Waiver)\b/g
const COST = /cost of attendance|\bCOA\b|\btotal\s+(?:(?:estimated|annual|yearly)\s+)*costs?\b|\b(?:annual|yearly) cost\b/i
const NOT_COST = /\bcosts? (?:of|for) (?:the )?(?:tuition|housing|fees|books|room|food)|\btuition cost|\bnet\b|remaining|\bafter\b|\bdirect cost|balance/i
const PROGRESS = /satisfactory academic progress|\bSAP\b|federal aid|\ball (?:students|aid)\b/i
const CHECK = /review|check|evaluat|assess/i
const KINDS = { loan: /\bloans?\b|\bborrow|\bPLUS\b/i, work: /work[- ]?study|campus job/i, award: /scholarships?\b|\bawards?\b|\bmerit\b|fellowship|bursary|waiver|discount/i, gift: /\bgrants?\b/i }

// Pieces of text: one table row or one sentence each. An amount alone on its line joins the label above it.
function split(text) {
  const lines = []; let at = 0
  for (const t of text.split('\n')) { lines.push({ start: at, end: at + t.length, t }); at += t.length + 1 }
  const rows = lines.filter(l => l.t.trim()), alone = l => l && /^\s*(?:₹|\$|£|€|Rs\.?|INR|USD)\s*[\d,.]+(?:\s*(?:\/|per|a|each)\s*(?:year|semester))?\s*$/i.test(l.t)
  const out = []
  rows.forEach((l, i) => {
    if (alone(l) && !l.stacked) { out.push({ start: l.start, end: l.end, line: i, stray: true }); return }
    let end = l.end
    if (alone(rows[i + 1]) && !/\d/.test(l.t)) { if (alone(rows[i + 2])) rows[i + 1].stray = true; else { end = rows[i + 1].end; rows[i + 1].stacked = true } }
    if (alone(l)) return
    const whole = text.slice(l.start, end), cut = /[.!?](?<!\bRs\.)(?<!\bDr\.)(?<!\bSt\.)[ \t]+(?=[A-Z])/g; let from = 0, m
    while ((m = cut.exec(whole))) { out.push({ start: l.start + from, end: l.start + m.index + 1, line: i }); from = m.index + m[0].length }
    out.push({ start: l.start + from, end: l.start + whole.length, line: i })
  })
  return out.map(u => { const raw = text.slice(u.start, u.end); return { ...u, text: raw.trim() } }).filter(u => u.text)
}

const YEARLY = /^[\s,(]*(?:(?:paid|awarded)\s+)?(?:(?:\/|per|a|each|every)\s*(?:academic\s+)?(?:year|yr|annum)\b|annually|yearly|p\.a\.)/i
const HALF = /^[\s,(]*(?:(?:paid|awarded)\s+)?(?:\/|per|a|each|every)\s*semester\b/i
// The yearly amount in one piece of text, or the reason it isn't clear.
function yearly(t, next, table) {
  const all = [...t.matchAll(MONEY)].map(m => ({ n: Number(m[2].replace(/,/g, '')), rest: t.slice(m.index + m[0].length), before: t.slice(0, m.index) }))
  const ns = all.map(a => a.n)
  if (all.some(a => /^\s*(?:k|lakhs?|lacs?|crores?|thousand|million)\b/i.test(a.rest) || /(?:^|\s)[-–]$/.test(a.before) || /(?:^|[^\w\s])\s*\($/.test(a.before))) return { why: 'the amount is written in a way this page can\'t read safely' }
  if (/one[- ]time|(?:first|freshman) year only|non-?renewable|for (?:the|your) first year\b/i.test(t + (/^(?:this|it)\b/i.test(next) ? ' ' + next : ''))) return { why: 'it is paid once, not every year' }
  if (/\bup to\s*$|\bas much as\s*$|\bfrom\s*$|\bbetween\s*$/i.test(all[0].before)) return { why: 'it gives a limit or a range, not a set amount' }
  if (all.length === 3 && ns[0] + ns[1] === ns[2]) return { n: ns[2] }
  if (all.length === 2 && HALF.test(all[0].rest) && YEARLY.test(all[1].rest) && ns[0] * 2 === ns[1]) return { n: ns[1] }
  if (all.length === 2 && YEARLY.test(all[0].rest) && HALF.test(all[1].rest) && ns[1] * 2 === ns[0]) return { n: ns[0] }
  if (all.length > 1) return { why: 'there is more than one amount' }
  const [a] = all
  if (HALF.test(a.rest)) return { n: a.n * 2, doubled: true }
  if (YEARLY.test(a.rest)) return { n: a.n }
  if (/\b(?:over|for|across)\s+(?:all\s+)?(?:\d|two|three|four|five)\s+years|\b(?:four|4|three|3|five|5)-year\b|\(\s*(?:\d|three|four|five) years/i.test(t) || table === 'years') return { why: 'it covers several years' }
  if (/semester|\bterm\b|quarter|month|\bfall\b|\bspring\b/i.test(t) || table) return { why: 'it isn\'t clear if this is for a year or part of one' }
  return { n: a.n }
}

export function readLetter(text) {
  text = String(text).replace(/\r\n?/g, '\n').slice(0, 50000)
  const units = split(text), found = {}, notes = []
  const set = (k, value, quotes, extra) => { found[k] = { value, quotes: [...new Set(quotes)], ...extra } }
  const empty = (k, why, quotes = []) => set(k, null, quotes, { why })
  const cash = u => u.text.match(MONEY), names = t => [...t.matchAll(NAME)].map(m => m[0].replace(/^(?:The|A|An|Your|Our|To|Keep|Both|This)\s+/, '').replace(/\s+/g, ' '))
  const has = (t, n) => t.replace(/\s+/g, ' ').includes(n)
  // Amounts with no yearly label can't be trusted if the letter says its table is for part of a year.
  const table = /(?:amounts?|awards?|figures|aid)\b[^.\n$₹]{0,30}\bfor (?:all )?(?:\d|three|four|five) years/i.test(text) ? 'years' : /(?:amounts?|awards?|figures|aid)\b[^.\n$₹]{0,30}\b(?:per|each|by) (?:semester|term|quarter)/i.test(text.split('\n').filter(l => !/\d/.test(l)).join('\n'))
  const symbols = [...new Set([...text.matchAll(MONEY)].map(m => /^(?:rs|inr|₹)/i.test(m[1]) ? '₹' : /usd|\$/i.test(m[1]) ? '$' : m[1]))]

  // The rule for keeping the scholarship
  const GPA = /\bC?GPA\b|grade[- ]point average|cumulative average/i
  const rules = []
  for (const u of units) {
    if (PROGRESS.test(u.text) || /high[- ]school|secondary school|admitted|entering/i.test(u.text)) continue
    const t = u.text.replace(/(?:on|out of|of)\s+an?\s+\d+(?:\.\d+)?[- ](?:point )?scale|out of \d+(?:\.\d+)?|\/\s*(?:4|10)(?:\.0+)?\b|\d+(?:\.\d+)?[- ](?:point )?scale/gi, ' ').replace(MONEY, ' ')
    const mins = GPA.test(t) ? [...new Set([...t.matchAll(/(?<![\d.,])(\d{1,2}\.\d{1,2}|(?<=GPA (?:of |at least |above )?)\d{1,2}|\d{1,2}(?= C?GPA))(?![\d%]|\.\d)/g)].map(m => +m[1]).filter(n => n > 0 && n <= 10))] : []
    const credits = [...t.matchAll(/(?<![\d.])(\d{1,3})\s+(?:[a-z-]+\s+){0,2}?(?:credits?|units|hours)\b(\s+(?:hours\s+)?(?:per|each|every|a)\s+(?:semester|term|quarter))?/gi)]
    if (!mins.length && !credits.length) continue
    let own = names(u.text); if (!own.length) own = [...new Set(units.filter(x => x.line === u.line && x.start < u.start && cash(x)).flatMap(x => names(x.text)))]
    rules.push({ u, mins, credits, names: own, odd: /GPA in (?!the\b|each|every|your|all)|(?:semester|term|major) GPA/i.test(t) })
  }

  // Money
  const groups = { cost: [], gift: [], award: [], loan: [], work: [] }
  units.forEach((u, i) => {
    if (!cash(u)) {
      // "City Grant 2,000" with no currency sign: too unsure to use, but a sum without it would be too small.
      const k = !GPA.test(u.text) && /(?<![\d.,-])(?:\d{1,3}(?:,\d{2,3})+|\d{3,6})(?:\.\d\d)?\s*$/.test(u.text) && !/20\d\d(?:\s*-\s*\d+)?\s*$/.test(u.text) && !/\btotals?\b/i.test(u.text) && ['loan', 'work', 'gift', 'award'].find(k => KINDS[k].test(u.text))
      if (k) groups[k].push({ u, own: names(u.text), why: 'an amount has no currency sign' })
      return
    }
    const t = u.text, next = units[i + 1]?.line === u.line && !cash(units[i + 1]) ? units[i + 1].text : ''
    if (u.stray) return notes.push({ text: 'Amount with no clear label, not used', quote: t })
    const isCost = COST.test(t) && !NOT_COST.test(t)
    let kinds = Object.keys(KINDS).filter(k => KINDS[k].test(t))
    if (!isCost && (NOT_COST.test(t) || /\b(?:sub-?)?totals?\b/i.test(t))) return notes.push({ text: 'Total or leftover cost, not used', quote: t })
    // "Merrow Grant Award" is a grant; "Merit Scholarship Loan" is a loan.
    const own = names(t).filter(n => !/^(?:Federal )?(?:Student )?Award$/.test(n))
    const item = { u, own, ...yearly(t, next, table) }
    if (isCost) kinds = ['cost', ...kinds]
    else if (kinds.length === 2 && kinds.includes('award') && kinds.includes('gift') && item.n != null && own.length < 2) kinds = [/grant/i.test(own[0] || '') ? 'gift' : 'award']
    if (kinds.length > 1) { item.why = 'different kinds of money are in the same sentence'; delete item.n }
    if (/TEACH Grant/i.test(t)) { item.why = 'a TEACH Grant can turn into a loan'; delete item.n }
    if (kinds[0] === 'award' && kinds.length === 1 && /(?:does not|doesn['’]t) depend on (?:your )?grades|no GPA requirement/i.test(t)) kinds = ['gift']
    if (kinds[0] === 'gift' && kinds.length === 1 && own.some(n => rules.some(r => r.names.includes(n)))) kinds = ['award']
    if (!kinds.length) return notes.push({ text: 'Not used', quote: t })
    kinds.forEach(k => groups[k].push(item))
  })
  // A named grant, scholarship or loan with no amount means a sum would be too small.
  for (const u of units) {
    const m = !cash(u) && u.text.length < 60 && u.text.match(/\b(Grant|Scholarship|Loan)\*?$/)
    if (m && !units.some(x => cash(x) && x.text.includes(u.text.replace(/\*$/, '')))) groups[{ Grant: 'gift', Scholarship: 'award', Loan: 'loan' }[m[1]]].push({ u, own: [], why: 'no amount is given for it' })
  }
  // The same money named twice, such as in a sentence and again in a table, must not be added twice.
  for (const k of ['gift', 'award', 'loan']) {
    const key = x => k === 'loan' ? (x.u.text.match(/unsubsidi[sz]ed|subsidi[sz]ed|PLUS|perkins/i) || [x.u.text])[0].toLowerCase() : x.own[0] || ''
    groups[k] = groups[k].filter((x, i, list) => {
      const twin = list.slice(0, i).find(y => key(y) === key(x) || (!x.own.length || !y.own.length) && k !== 'loan' && y.n === x.n)
      if (!twin) return true
      if (key(x) && key(twin) === key(x) && twin.n === x.n && twin.u.text !== x.u.text) return false
      x.why = twin.why = 'the same money may be listed twice'; delete x.n; delete twin.n; return true
    })
  }
  for (const k of ['gift', 'award', 'loan']) {
    const list = groups[k], sum = list.reduce((t, x) => t + (x.n || 0), 0)
    const top = list.length > 2 && list.find(x => x.n && x.n * 2 === sum)
    if (top) { top.why = 'one line may be the total of the others'; delete top.n }
  }
  const quotes = list => list.map(x => x.u.text)
  const add = (k, list, none) => {
    const bad = list.find(x => x.n == null)
    if (!list.length) return empty(k, none)
    if (bad) return empty(k, `Left empty: ${bad.why}.`, quotes(list))
    set(k, list.reduce((t, x) => t + x.n, 0), quotes(list), { doubled: list.some(x => x.doubled) })
  }
  const costs = groups.cost
  if (costs.length && costs.every(x => x.n != null) && new Set(costs.map(x => x.n)).size > 1) empty('cost', 'Left empty: the letter gives different totals.', quotes(costs))
  else add('cost', costs.length > 1 && costs.every(x => x.n != null) ? costs.slice(0, 1) : costs, 'No full yearly cost found. Tuition alone isn\'t the full cost.')
  add('gift', groups.gift, 'No grants with an amount found.')
  add('loan', groups.loan, 'No loans with an amount found.')
  groups.work.forEach(x => notes.push({ text: 'Work-study. You earn this by working, so it isn\'t counted', quote: x.u.text }))

  const awards = groups.award
  const mine = a => rules.filter(r => r.names.length ? r.names.some(n => a.own.includes(n)) : awards.length === 1)
  const tied = awards.filter(a => mine(a).length), used = [...new Set(tied.flatMap(mine))]
  const shared = tied.length < 2 || used.every(r => tied.every(a => mine(a).includes(r)))
  if (!awards.length) empty('award', 'No scholarship with an amount found.')
  else if (!tied.length) empty('award', 'Left empty: the letter names a scholarship but no grade or credit rule for it. Ask the college.', quotes(awards))
  else if (!shared) empty('award', 'Left empty: the scholarships have different rules, and this page can only follow one.', quotes(tied))
  else add('award', tied, '')
  if (tied.length) awards.filter(a => !tied.includes(a)).forEach(a => notes.push({ text: 'Scholarship with no rule given, not counted', quote: a.u.text, matters: true }))

  const apply = awards.length ? used : rules, many = 'Left empty: the scholarships have different rules.'
  const minRules = apply.filter(r => r.mins.length), mins = [...new Set(minRules.flatMap(r => r.mins))], q = list => list.map(r => r.u.text)
  if (!mins.length) empty('min', 'No average for keeping the scholarship found.')
  else if (!shared) empty('min', many, q(minRules))
  else if (mins.length > 1 || minRules.some(r => r.odd)) empty('min', mins.length > 1 ? 'Left empty: more than one average is given.' : 'Left empty: the average is for certain courses or one term only.', q(minRules))
  else set('min', mins[0], q(minRules))

  const crRules = apply.filter(r => r.credits.length), crs = [...new Set(crRules.flatMap(r => r.credits.map(c => +c[1])))]
  const crClear = r => r.credits.every(c => !c[2]) && /(?:per|each|every|a)\s+(?:academic\s+)?year|annually/i.test(r.u.text) && /pass|complet|earn|finish|maintain|need|requir|must/i.test(r.u.text)
  if (!crs.length) empty('minCredits', 'No number of credits a year found.')
  else if (!shared) empty('minCredits', many, q(crRules))
  else if (crs.length > 1 || !crRules.every(crClear)) empty('minCredits', 'Left empty: the letter gives credits, but not one clear number to pass each year.', q(crRules))
  else set('minCredits', crs[0], q(crRules))

  // When it is checked
  const checks = units.filter(u => CHECK.test(u.text) && !/\bfees?\b|tuition|FAFSA|financial need|\bnot\b/i.test(u.text))
  const term = checks.filter(u => /\b(?:each|every|per)\s+(?:\w+\s+)?(?:semester|term|quarter)/i.test(u.text))
  const at = (re, y) => checks.filter(u => re.test(u.text)).map(u => ({ u, y }))
  const set1 = at(/(?:end of|after|following)\s+(?:your\s+|the\s+)?(?:(?:first|freshman)\s+(?:academic\s+)?year|year\s+(?:one|1)\b)/i, 1)
  const set2 = at(/(?:end of|after|following)\s+(?:your\s+|the\s+)?(?:(?:second|sophomore)\s+(?:academic\s+)?year|year\s+(?:two|2)\b|two years)/i, 2)
  const late = checks.filter(u => /(?:third|junior|fourth)\s+year|year\s+(?:three|3|four|4)\b/i.test(u.text)), exact = [...set1, ...set2]
  const every = at(/annually|(?:each|every)\s+(?:academic\s+)?(?:year|spring)/i, 1)
  const when = exact.length ? exact : every
  if (term.length) empty('firstCheck', 'Left empty: it is checked every term, and this page only checks once a year.', term.map(u => u.text))
  else if (late.length || new Set(when.map(x => x.y)).size > 1) empty('firstCheck', 'Left empty: it isn\'t clear when the first check is.', [...late, ...when.map(x => x.u)].map(u => u.text))
  else if (when.length) set('firstCheck', when[0].y, when.map(x => x.u.text))
  else empty('firstCheck', 'The letter doesn\'t say when it is first checked.')

  // Warning year
  const warn = units.filter(u => /probation|warning|\bgrace\b/i.test(u.text))
  const NO = /\b(?:no|without(?:\s+an?)?|not\s+(?:offer|give|have|allow|include|provide)(?:\s+an?)?)\s+(?:\w+\s+)?(?:probation|warning|grace)/i
  const YES = /(?:probation(?:ary)?|warning|grace)\s+(?:academic\s+)?year|year\s+(?:of|on)\s+(?:probation|warning|grace)/i
  const says = warn.map(u => NO.test(u.text) ? false : YES.test(u.text) ? true : null)
  if (!warn.length) empty('probation', 'The letter doesn\'t mention a warning year.')
  else if (says.includes(null) || new Set(says).size > 1) empty('probation', 'Left empty: a warning is mentioned, but not clearly a full year.', warn.map(u => u.text))
  else set('probation', says[0], warn.map(u => u.text))

  if (symbols.length > 1) for (const k of ['cost', 'gift', 'award', 'loan']) if (found[k].value != null) empty(k, 'Left empty: the letter uses more than one currency.', found[k].quotes)
  return { found, notes, cur: symbols.length === 1 ? symbols[0] : null }
}
