// Unit tests for the pure logic modules. Run with: npm test (Node's built-in test runner).
// The first four tests are the worked examples from section 14 of the PRD.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { calculate, estimateRange, ecoGrade, hotspot, linearRegression, forecast } from '../src/utils/calc.js'
import { buildTips, quadrants, planSaving } from '../src/utils/tips.js'
import { validateNumber } from '../src/utils/validate.js'
import { accuracyOf, PERSONAS } from '../src/utils/questions.js'
import { addHistory } from '../src/utils/storage.js'

const data = JSON.parse(readFileSync(new URL('../public/data/factors.json', import.meta.url)))
const tipMeta = JSON.parse(readFileSync(new URL('../public/data/tips.json', import.meta.url)))
const near = (actual, expected, pct = 0.01) => assert.ok(Math.abs(actual - expected) <= Math.abs(expected) * pct, `${actual} is not within ${pct * 100}% of ${expected}`)
const line = (r, id) => r.lines.find((l) => l.id === id)

test('TC01 car commute: 20 km x 5 days x 52 weeks at 15 km/L = about 797 kg, 399 kg when 2 carpool', () => {
  const base = { commuteMode: 'car', fuel: 'petrol', kmPerDay: 20, daysPerWeek: 5, mileage: 15, sharing: 1 }
  near(line(calculate(base, data), 'commute').kg, 797.3)
  near(line(calculate({ ...base, sharing: 2 }, data), 'commute').kg, 398.7)
})

test('TC02 electricity: 150 kWh/month for a household of 3 = 426 kg per person', () => {
  const r = calculate({ elecMethod: 'bill', kwhPerMonth: 150, household: 3 }, data)
  near(line(r, 'electricity').kg, 426)
})

test('TC03 LPG: 1 cylinder/month for a household of 4 = 127.8 kg per person', () => {
  const r = calculate({ lpgPerMonth: 1, household: 4 }, data)
  near(line(r, 'lpg').kg, 127.8)
})

test('TC04 What-If AC 24 -> 26 C: 1,440 kWh AC saves about 123 kg and about Rs 1,200', () => {
  const base = { elecMethod: 'appliances', acHours: 8, acMonths: 5, acSetpoint: 24 }
  const before = calculate(base, data)
  near(line(before, 'elec_ac').kg, 1022.4)
  const after = calculate({ ...base, acRaise: 2 }, data)
  near(before.total - after.total, 122.7)
  near(before.cost - after.cost, 1209.6)
})

test('TC05 all zeros, blanks and bad values never give NaN; only the 14 basic meals a week remain', () => {
  for (const inputs of [{}, { kmPerDay: '', kwhPerMonth: 'abc', household: 0 }, { commuteMode: 'car', kmPerDay: -5 }]) {
    const r = calculate(inputs, data)
    near(r.total, 14 * 52 * 0.5) // 364 kg: plant-based meals only
    assert.equal(r.lines.length, 1)
    assert.ok(r.byCategory.every((c) => Number.isFinite(c.kg) && Number.isFinite(c.share)))
  }
  assert.match(hotspot(calculate({}, data)), /^Food is your biggest hotspot at 100%/)
  assert.match(hotspot({ total: 0, byCategory: [], lines: [] }), /Enter a few activities/)
})

test('TC06 very large values stay finite and categories add up to the total', () => {
  const r = calculate({ ...PERSONAS.professional.values, kmPerDay: 300, kwhPerMonth: 5000, longFlights: 100 }, data)
  assert.ok(Number.isFinite(r.total))
  const sum = r.byCategory.reduce((s, c) => s + c.kg, 0)
  near(sum, r.total, 0.000001)
})

test('TC07 validation: numbers only, no negatives, sensible maximums', () => {
  assert.equal(validateNumber('12', { max: 300 }).value, 12)
  assert.match(validateNumber('12km').error, /number only/)
  assert.match(validateNumber('-3').error, /negative/)
  assert.match(validateNumber('500', { max: 300, unit: 'km' }).error, /maximum allowed is 300 km/)
  assert.match(validateNumber('2.5', { integer: true }).error, /whole number/)
  assert.equal(validateNumber('').empty, true)
})

test('TC08 tips are ranked by saving / effort and marked biggest and easiest win', () => {
  const inputs = PERSONAS.professional.values
  const tips = buildTips(inputs, data, tipMeta)
  assert.ok(tips.length >= 5)
  const score = (t) => t.kg / { Low: 1, Medium: 2, High: 3 }[t.effort]
  for (let k = 1; k < tips.length; k++) assert.ok(score(tips[k - 1]) >= score(tips[k]))
  const biggest = tips.find((t) => t.badge === 'Biggest win')
  assert.equal(biggest.kg, Math.max(...tips.map((t) => t.kg)))
  assert.equal(tips.find((t) => t.badge === 'Easiest win').effort, 'Low')
  const q = quadrants(tips)
  assert.equal(q.doFirst.length + q.plan.length + q.quick.length + q.later.length, tips.length)
})

test('TC09 a combined plan is not double counted', () => {
  const inputs = PERSONAS.professional.values
  const tips = buildTips(inputs, data, tipMeta)
  const shift = tips.find((t) => t.id === 'commute_shift')
  const pool = tips.find((t) => t.id === 'carpool')
  const both = planSaving(inputs, data, [shift, pool])
  assert.ok(both.kg < shift.kg + pool.kg)
  assert.ok(both.kg > Math.max(shift.kg, pool.kg))
})

test('TC10 range and accuracy: quick about +-30%, detailed about +-10% when fully answered', () => {
  assert.equal(estimateRange(1000, 'quick', 0).pct, 0.3)
  near(estimateRange(1000, 'detailed', 1).pct, 0.1)
  const inputs = PERSONAS.student.values
  assert.equal(accuracyOf(inputs, 'quick', []), 0)
  assert.equal(accuracyOf(inputs, 'quick', ['commuteMode', 'kmPerDay', 'daysPerWeek', 'mediumFlights', 'kwhPerMonth', 'lpgPerMonth', 'diet', 'deliveryPerWeek', 'streamingHours']), 1)
})

test('TC11 eco-grade, hotspot sentence, regression forecast and history limit', () => {
  assert.equal(ecoGrade(1400).grade, 'A')
  assert.equal(ecoGrade(2900).grade, 'C')
  assert.equal(ecoGrade(6000).grade, 'E')
  const r = calculate({ commuteMode: 'car', kmPerDay: 40, daysPerWeek: 6, mileage: 12, kwhPerMonth: 50 }, data)
  assert.match(hotspot(r), /^Transport is your biggest hotspot at \d+%, mostly petrol car commute\.$/)
  const { slope, intercept } = linearRegression([3, 2.8, 2.6])
  near(slope, -0.2)
  near(intercept, 3)
  near(forecast([3, 2.8, 2.6], 1)[0], 2.4)
  let h = []
  for (let k = 0; k < 15; k++) h = addHistory(h, { total: k })
  assert.equal(h.length, 12)
  assert.equal(h[0].total, 3)
})
