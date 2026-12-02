// tips.js - rule-based reduction tips (FR-20 to FR-22).
// Each rule says when it applies and how it changes the inputs. The saving is then simply
// calculate(before) - calculate(after), so every tip uses the same engine as the dashboard.
import { calculate, num } from './calc.js'

const OWN_OR_PAID = ['car', 'two_wheeler', 'cab', 'auto']
const meat = (i) => num(i.chicken) + num(i.fish) + num(i.redMeat)

export const TIP_RULES = {
  commute_shift: { applies: (i) => OWN_OR_PAID.includes(i.commuteMode) && num(i.daysPerWeek) >= 2 && num(i.kmPerDay) > 0, change: () => ({ shiftDays: 2 }) },
  carpool: { applies: (i) => i.commuteMode === 'car' && num(i.sharing) < 2 && num(i.kmPerDay) > 0, change: () => ({ sharing: 2 }) },
  flight_to_train: { applies: (i) => num(i.shortFlights) + num(i.mediumFlights) >= 1, change: () => ({ flightsToTrain: 1 }) },
  ac_setpoint: { applies: (i) => num(i.acHours) > 0 && num(i.acMonths) > 0 && (num(i.acSetpoint) || 24) < 26, change: (i) => ({ acRaise: 26 - (num(i.acSetpoint) || 24) }) },
  bldc_fans: { applies: (i) => !i.bldc && num(i.fanCount) > 0 && num(i.fanHours) > 0, change: () => ({ bldc: true }) },
  standby: { applies: (i) => !i.standbyCut && (num(i.kwhPerMonth) > 0 || i.elecMethod === 'appliances'), change: () => ({ standbyCut: true }) },
  solar: { applies: (i) => num(i.solarShare) < 50 && (num(i.kwhPerMonth) > 0 || i.elecMethod === 'appliances'), change: () => ({ solarShare: 50 }) },
  meat_free: { applies: (i) => meat(i) > 0 && num(i.meatFreeDays) < 2, change: () => ({ meatFreeDays: 2 }) },
  less_red_meat: { applies: (i) => num(i.redMeat) > 0, change: (i) => ({ redMeat: num(i.redMeat) / 2 }) },
  food_waste: { applies: (i) => i.foodWaste === 'some' || i.foodWaste === 'alot', change: () => ({ foodWaste: 'none' }) },
  fewer_deliveries: { applies: (i) => num(i.deliveryPerWeek) >= 2, change: (i) => ({ deliveryPerWeek: num(i.deliveryPerWeek) - 2 }) },
  second_hand: { applies: (i) => num(i.clothesPerMonth) > 0 && num(i.secondHandPct) < 50, change: () => ({ secondHandPct: 50 }) },
  bundle_orders: { applies: (i) => num(i.parcelsPerMonth) >= 3, change: (i) => ({ parcelsPerMonth: num(i.parcelsPerMonth) * 0.6 }) },
  compost: { applies: (i) => !i.compost && num(i.wasteKgPerWeek) > 0, change: () => ({ compost: true, segregate: true }) },
  streaming: { applies: (i) => num(i.streamingHours) > 0 && num(i.streamingCut) < 0.5, change: () => ({ streamingCut: 0.5 }) },
}

export const EFFORT_WEIGHT = { Low: 1, Medium: 2, High: 3 }

// Curried comparator: sort by a score function, highest first.
const byScore = (score) => (a, b) => score(b) - score(a)

// Returns ranked tips with kg and rupees saved per year (FR-20, FR-21).
export function buildTips(inputs, data, meta) {
  const before = calculate(inputs, data)
  const tips = meta
    .filter((t) => TIP_RULES[t.id]?.applies(inputs))
    .map((t) => {
      const change = TIP_RULES[t.id].change(inputs)
      const after = calculate({ ...inputs, ...change }, data)
      return { ...t, change, kg: before.total - after.total, rupees: before.cost - after.cost }
    })
    .filter((t) => t.kg >= 1)
    .sort(byScore((t) => t.kg / EFFORT_WEIGHT[t.effort]))
  if (tips.length) {
    const biggest = [...tips].sort(byScore((t) => t.kg))[0]
    const easy = tips.filter((t) => t.effort === 'Low').sort(byScore((t) => t.kg))[0]
    biggest.badge = 'Biggest win'
    if (easy && easy !== biggest) easy.badge = 'Easiest win'
  }
  return tips
}

// FR-22: place each tip in an Impact x Effort quadrant. "High impact" = at least the median saving.
export function quadrants(tips) {
  const sorted = tips.map((t) => t.kg).sort((a, b) => a - b)
  const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0
  const q = { doFirst: [], plan: [], quick: [], later: [] }
  for (const t of tips) {
    const high = t.kg >= median
    const easy = t.effort === 'Low'
    q[high ? (easy ? 'doFirst' : 'plan') : easy ? 'quick' : 'later'].push(t)
  }
  return q
}

// Combined effect of several chosen tips (FR-24), applied together so savings are not double counted.
export function planSaving(inputs, data, tips) {
  const change = tips.reduce((acc, t) => ({ ...acc, ...t.change }), {})
  const before = calculate(inputs, data)
  const after = calculate({ ...inputs, ...change }, data)
  return { kg: before.total - after.total, rupees: before.cost - after.cost }
}
