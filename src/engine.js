// All grade sums are whole numbers, so a GPA sitting exactly on the minimum is never lost to rounding.
export const SCALES = {
  us: { name: 'US letters, out of 4', max: 4, grades: [['A', 4], ['A-', 3.7], ['B+', 3.3], ['B', 3], ['B-', 2.7], ['C+', 2.3], ['C', 2], ['C-', 1.7], ['D+', 1.3], ['D', 1], ['F', 0]] },
  ten: { name: '10-point letters (O to F)', max: 10, grades: [['O', 10], ['A+', 9], ['A', 8], ['B+', 7], ['B', 6], ['C', 5], ['P', 4], ['F', 0]] },
}
const points = (scale, i) => Math.round(SCALES[scale].grades[i][1] * 10)
const units = c => Math.round(c.credits * 2) // half credits allowed
const sum = (list, f) => list.reduce((t, x) => t + f(x), 0)

export const gpa = (courses, scale) => sum(courses, c => points(scale, c.g) * units(c)) / (10 * sum(courses, units))
// How far the grades sit above the minimum. Below zero means the check is failed.
const slack = (courses, scale, min) => 10 * sum(courses, c => points(scale, c.g) * units(c)) - Math.round(min * 100) * sum(courses, units)
const earned = courses => sum(courses, c => c.fail ? 0 : c.credits)

export const total = (offer, years, kept = years) => years * (offer.cost - offer.gift) - offer.award * kept

// Years of scholarship actually paid. grades: one list of courses per year, { g: index in scale, credits }.
export function yearsPaid(offer, grades, scale) {
  const N = grades.length, last = SCALES[scale].grades.length - 1
  if (!offer.award || !offer.min && !offer.minCredits) return { kept: N, checks: [] }
  const checks = []; let warned = false
  for (let t = offer.firstCheck || 1; t < N; t++) {
    const soFar = grades.slice(0, t).flat()
    const got = earned(grades[t - 1].map(c => ({ ...c, fail: c.g === last })))
    const ok = slack(soFar, scale, offer.min || 0) >= 0 && got >= (offer.minCredits || 0)
    checks.push({ year: t, gpa: gpa(soFar, scale), credits: got, ok, warning: !ok && !!offer.probation && !warned })
    if (!ok && (!offer.probation || warned)) return { kept: t, checks }
    warned = !ok
  }
  return { kept: N, checks }
}

// best[k]: the most grade points that k single-grade steps can remove. Exact, one course at a time.
function worst(courses, scale) {
  const last = SCALES[scale].grades.length - 1
  let best = [0]; const picks = []
  for (const c of courses) {
    const loss = []; for (let s = 0; c.g + s <= last; s++) loss.push((points(scale, c.g) - points(scale, c.g + s)) * units(c))
    const next = Array(best.length + loss.length - 1).fill(-1), pick = next.slice()
    best.forEach((b, k) => loss.forEach((l, s) => { if (b + l > next[k + s]) { next[k + s] = b + l; pick[k + s] = s } }))
    picks.push(pick); best = next
  }
  const steps = k => { const out = []; for (let j = courses.length - 1; j >= 0; j--) { out[j] = picks[j][k]; k -= out[j] } return out }
  return { best, steps }
}

// Fewest single-grade steps down that fail the GPA rule at check t (and again a year later if there is a probation year).
export function smallestSlip(offer, grades, scale, t) {
  const now = grades.slice(0, t).flat(), first = worst(now, scale), need = slack(now, scale, offer.min)
  const fails = (loss, room) => 10 * loss > room
  const done = (a, b = []) => {
    let i = 0
    const down = [...grades.slice(0, t), ...(b.length ? [grades[t]] : [])].map(y => y.map(() => 0))
    down.forEach((y, yi) => y.forEach((_, ci) => { down[yi][ci] = [...a, ...b][i++] }))
    return { check: t, count: sum([...a, ...b], x => x), down }
  }
  if (!offer.probation) { const k = first.best.findIndex(l => fails(l, need)); return k < 0 ? null : done(first.steps(k)) }
  const later = grades[t], second = worst(later, scale), need2 = slack([...now, ...later], scale, offer.min)
  let win = null
  first.best.forEach((l, k) => {
    if (!fails(l, need)) return
    const m = second.best.findIndex(l2 => fails(l + l2, need2))
    if (m >= 0 && (!win || k + m < win[0] + win[1])) win = [k, m]
  })
  return win && done(first.steps(win[0]), second.steps(win[1]))
}

// Fewest failed courses in one year that miss the credit minimum.
export function failsToMissCredits(offer, year) {
  let left = sum(year, c => c.credits), n = 0
  for (const c of [...year].sort((a, b) => b.credits - a.credits)) { if (left < offer.minCredits) break; left -= c.credits; n++ }
  return left < offer.minCredits ? n : null
}

export function compare(offers, grades, scale) {
  const N = grades.length, full = offers.map(o => total(o, N))
  if (full[0] === full[1]) return { kind: 'tie', full }
  const c = full[0] < full[1] ? 0 : 1, offer = offers[c], other = full[1 - c]
  const base = { cheaper: c, full, gap: other - full[c] }
  if (!offer.award || !offer.min && !offer.minCredits) return { ...base, kind: 'none' }
  const extra = offer.probation ? 1 : 0, danger = []
  for (let t = offer.firstCheck || 1; t + extra < N; t++) if (total(offer, N, t + extra) > other) danger.push(t)
  if (!danger.length) return { ...base, kind: 'safe', worst: total(offer, N, Math.min(N, (offer.firstCheck || 1) + extra)) }
  const slips = offer.min ? danger.map(t => smallestSlip(offer, grades, scale, t)).filter(Boolean) : []
  const slip = slips.reduce((a, b) => !a || b.count < a.count ? b : a, null)
  const lostAt = slip && slip.check + extra
  let fails = null
  if (offer.minCredits) for (const t of danger) {
    const each = [grades[t - 1], ...(extra ? [grades[t]] : [])].map(y => failsToMissCredits(offer, y))
    const n = each.includes(null) ? null : sum(each, x => x)
    if (n !== null && (!fails || n < fails.count)) fails = { count: n, check: t }
  }
  return { ...base, kind: 'catch', danger, needYears: Math.max(...danger) + extra + 1, slip, fails, after: slip && total(offer, N, lostAt), lostAt }
}
