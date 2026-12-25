// All grade sums are whole numbers, so a GPA sitting exactly on the minimum is never lost to rounding.
export const SCALES = {
  us: { name: 'US letters, out of 4', max: 4, letter: 3, grades: [['A', 4], ['A-', 3.7], ['B+', 3.3], ['B', 3], ['B-', 2.7], ['C+', 2.3], ['C', 2], ['C-', 1.7], ['D+', 1.3], ['D', 1], ['D-', 0.7], ['F', 0]] },
  ten: { name: '10-point letters (O to F)', max: 10, letter: 1, grades: [['O', 10], ['A+', 9], ['A', 8], ['B+', 7], ['B', 6], ['C', 5], ['P', 4], ['F', 0]] },
}
const points = (scale, i) => Math.round(SCALES[scale].grades[i][1] * 10)
const units = c => Math.round(c.credits * 2) // half credits allowed
const sum = (list, f) => list.reduce((t, x) => t + f(x), 0)

export const gpa = (courses, scale) => sum(courses, c => points(scale, c.g) * units(c)) / (10 * sum(courses, units))
export const total = (offer, years, kept = years) => years * (offer.cost - offer.gift) - offer.award * kept
export const hasRule = o => !!(o.award && (o.min || o.minCredits))
// One whole letter lower: B+ to C+, or A to B+ on the 10-point scale. Below the last grade there is only F.
export const lower = (g, scale) => Math.min(g + SCALES[scale].letter, SCALES[scale].grades.length - 1)

// One renewal check after year t. state.kept is 0 while the scholarship is running, then the years it was paid.
function check(offer, state, t, pts, all, earned) {
  if (state.kept || !hasRule(offer) || t < (offer.firstCheck || 1)) return state
  if (10 * pts >= Math.round((offer.min || 0) * 100) * all && earned >= (offer.minCredits || 0)) return { ...state, warned: false }
  return offer.probation && !state.used ? { kept: 0, warned: true, used: true } : { ...state, kept: t, warned: false }
}
const yearSums = (year, scale) => ({ pts: sum(year, c => points(scale, c.g) * units(c)), all: sum(year, units), earned: sum(year, c => points(scale, c.g) ? c.credits : 0) })

// Years of scholarship actually paid. grades: one list of courses per year, { g: index in scale, credits }.
export function yearsPaid(offer, grades, scale) {
  const N = grades.length, checks = []; let state = { kept: 0, warned: false }, pts = 0, all = 0
  for (let t = 1; t < N && !state.kept; t++) {
    const y = yearSums(grades[t - 1], scale); pts += y.pts; all += y.all
    state = check(offer, state, t, pts, all, y.earned)
    if (hasRule(offer) && t >= (offer.firstCheck || 1)) checks.push({ year: t, gpa: pts / (10 * all), credits: y.earned, ok: !state.kept && !state.warned, warning: state.warned })
  }
  return { kept: state.kept || N, checks }
}

// Fewest courses that, each one letter lower, make offers[c] cost more than the other one. The same grades count at both.
// Exact: goes year by year and keeps the cheapest way to reach every different situation.
export function smallestSlip(offers, c, grades, scale) {
  const N = grades.length, keep = (map, key, v) => { if (!(map.get(key)?.count <= v.count)) map.set(key, v) }
  let now = new Map([['', { count: 0, pts: 0, states: offers.map(() => ({ kept: 0, warned: false })), courses: [] }]]), all = 0
  for (let t = 1; t < N; t++) {
    const year = grades[t - 1], full = yearSums(year, scale); all += full.all
    let ways = new Map([['', { count: 0, pts: full.pts, earned: full.earned, courses: [] }]])
    year.forEach((course, j) => {
      const g = lower(course.g, scale), loss = (points(scale, course.g) - points(scale, g)) * units(course)
      if (!loss) return
      const next = new Map()
      for (const w of ways.values()) for (const v of [w, { count: w.count + 1, pts: w.pts - loss, earned: w.earned - (points(scale, g) ? 0 : course.credits), courses: [...w.courses, { year: t - 1, course: j }] }]) keep(next, `${v.pts}|${v.earned}`, v)
      ways = next
    })
    const next = new Map()
    for (const s of now.values()) for (const w of ways.values()) {
      const pts = s.pts + w.pts, states = offers.map((o, i) => check(o, s.states[i], t, pts, all, w.earned))
      keep(next, `${pts}|${states.map(x => x.kept + (x.used ? 'u' : '')).join('|')}`, { count: s.count + w.count, pts, states, courses: [...s.courses, ...w.courses] })
    }
    now = next
  }
  let win = null
  for (const s of now.values()) {
    const kept = s.states.map(x => x.kept || N), cost = offers.map((o, i) => total(o, N, kept[i]))
    if (cost[c] > cost[1 - c] && (!win || s.count < win.count)) win = { count: s.count, courses: s.courses, kept, cost }
  }
  return win
}

export function compare(offers, grades, scale) {
  const N = grades.length, full = offers.map(o => total(o, N))
  if (full[0] === full[1]) return { kind: 'tie', full }
  const c = full[0] < full[1] ? 0 : 1, offer = offers[c], other = full[1 - c], base = { cheaper: c, full, gap: other - full[c] }
  if (!hasRule(offer)) return { ...base, kind: 'none' }
  const first = Math.min(N, (offer.firstCheck || 1) + (offer.probation ? 1 : 0))
  if (total(offer, N, first) <= other) return { ...base, kind: 'safe', worst: total(offer, N, first) }
  let needYears = first; while (total(offer, N, needYears) >= other) needYears++
  return { ...base, kind: 'catch', needYears, slip: smallestSlip(offers, c, grades, scale) }
}
