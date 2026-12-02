// calc.js - the calculation engine (PRD section 8.3 and 9, FR-7 to FR-11).
// Every exported function is pure: the same inputs and factors always give the same result,
// nothing is read from the page and nothing is stored. This is what makes it unit-testable.

export const CATEGORIES = [
  { id: 'transport', label: 'Transport', color: '#0072B2' },
  { id: 'travel', label: 'Long-distance travel', color: '#56B4E9' },
  { id: 'energy', label: 'Home energy', color: '#E69F00' },
  { id: 'food', label: 'Food', color: '#009E73' },
  { id: 'shopping', label: 'Shopping & waste', color: '#CC79A7' },
  { id: 'digital', label: 'Digital life', color: '#D55E00' },
]

const WEEKS = 52
const DAYS_PER_MONTH = 30
const FUEL_NAMES = { petrol: 'Petrol', diesel: 'Diesel', cng: 'CNG', electric: 'Electric' }
const PKM_MODES = {
  auto: ['pkm_auto', 'fare_auto', 'Auto / e-rickshaw commute'],
  bus: ['pkm_bus', 'fare_bus', 'City bus commute'],
  metro: ['pkm_metro', 'fare_metro', 'Metro commute'],
  local_train: ['pkm_local_train', 'fare_local_train', 'Local train commute'],
  cab: ['pkm_cab', 'fare_cab', 'Cab commute'],
}

// Any blank, negative or non-numeric value is treated as 0, so the result can never be NaN.
export const num = (v) => {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? n : 0
}
export const fmt = (n, digits = 0) =>
  Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: digits, minimumFractionDigits: 0 })
export const tonnes = (kg) => fmt(kg / 1000, 2)

// Closure: remembers the household size and splits shared values per person.
export const perPerson = (household) => {
  const people = Math.max(1, Math.round(num(household)) || 1)
  return (value) => value / people
}

// Base class: keeps the factor data and collects one "line" per activity.
export class Calculator {
  constructor(data) {
    this.data = data
    this.lines = []
  }
  f(id) {
    const factor = this.data.factors[id]
    if (!factor) throw new Error(`Unknown factor: ${id}`)
    return factor.value
  }
  price(id) {
    return this.data.prices?.[id] ?? 0
  }
  add(category, id, label, kg, formula, factorIds, rupees = 0) {
    if (!(Number.isFinite(kg) && kg > 0.0001)) return
    this.lines.push({ category, id, label, kg, rupees: Number.isFinite(rupees) ? Math.max(0, rupees) : 0, formula, factorIds })
  }
}

// One method per category; run() calls them in order.
export class FootprintCalculator extends Calculator {
  transport(i) {
    const days = Math.min(7, num(i.daysPerWeek))
    const shift = Math.min(days, num(i.shiftDays))
    const km = num(i.kmPerDay)
    const kmYear = km * (days - shift) * WEEKS
    const kmText = `${fmt(km)} km/day × ${days - shift} days × 52 weeks = ${fmt(kmYear)} km`
    const share = Math.max(1, Math.round(num(i.sharing)) || 1)
    const mode = i.commuteMode

    if (mode === 'car' || mode === 'two_wheeler') {
      const fuel = mode === 'two_wheeler' ? 'petrol' : i.fuel || 'petrol'
      const name = mode === 'car' ? `${FUEL_NAMES[fuel]} car commute` : 'Two-wheeler commute'
      if (fuel === 'electric') {
        const kwh = kmYear * this.f('ev_car_kwh_km')
        const kg = (kwh * this.f('grid')) / share
        this.add('transport', 'commute', name, kg,
          `${kmText}; ${fmt(kmYear)} km × ${this.f('ev_car_kwh_km')} kWh/km × ${this.f('grid')} kg/kWh ÷ ${share} sharing = ${fmt(kg)} kg`,
          ['ev_car_kwh_km', 'grid'], (kwh * this.price('electricity')) / share)
      } else {
        const mileage = num(i.mileage) || (mode === 'car' ? 15 : 45)
        const unit = fuel === 'cng' ? 'kg' : 'L'
        const used = kmYear / mileage
        const kg = (used * this.f(fuel)) / share
        this.add('transport', 'commute', name, kg,
          `${kmText}; ${fmt(kmYear)} km ÷ ${mileage} km/${unit} = ${fmt(used, 1)} ${unit} × ${this.f(fuel)} kg/${unit} ÷ ${share} sharing = ${fmt(kg)} kg`,
          [fuel], (used * this.price(fuel)) / share)
      }
    } else if (mode === 'ebike') {
      const kwh = kmYear * this.f('ebike_kwh_km')
      const kg = kwh * this.f('grid')
      this.add('transport', 'commute', 'E-bike commute', kg,
        `${kmText}; × ${this.f('ebike_kwh_km')} kWh/km × ${this.f('grid')} kg/kWh = ${fmt(kg)} kg`,
        ['ebike_kwh_km', 'grid'], kwh * this.price('electricity'))
    } else if (PKM_MODES[mode]) {
      const [factorId, fareId, label] = PKM_MODES[mode]
      const kg = kmYear * this.f(factorId)
      this.add('transport', 'commute', label, kg, `${kmText} × ${this.f(factorId)} kg/passenger-km = ${fmt(kg)} kg`,
        [factorId], kmYear * this.price(fareId))
    }

    // What-If / tip: days moved to the metro are added back as metro trips.
    if (shift > 0 && km > 0 && mode !== 'metro') {
      const metroKm = km * shift * WEEKS
      const kg = metroKm * this.f('pkm_metro')
      this.add('transport', 'commute_shift', 'Metro (shifted days)', kg,
        `${fmt(km)} km × ${shift} days × 52 weeks = ${fmt(metroKm)} km × ${this.f('pkm_metro')} kg/passenger-km = ${fmt(kg)} kg`,
        ['pkm_metro'], metroKm * this.price('fare_metro'))
    }
  }

  travel(i) {
    let toTrain = num(i.flightsToTrain)
    for (const band of ['short', 'medium', 'long']) {
      let trips = num(i[`${band}Flights`])
      if (band !== 'long' && toTrain > 0) {
        const moved = Math.min(trips, toTrain)
        trips -= moved
        toTrain -= moved
        if (moved > 0) {
          const km = moved * 2 * this.f(`dist_${band}`)
          const kg = km * this.f('train_ac')
          this.add('travel', `train_instead_${band}`, 'Train instead of flight', kg,
            `${fmt(moved, 1)} return trips × 2 × ${fmt(this.f(`dist_${band}`))} km = ${fmt(km)} km × ${this.f('train_ac')} kg/passenger-km = ${fmt(kg)} kg`,
            [`dist_${band}`, 'train_ac'], km * this.price('fare_train_ac'))
        }
      }
      const km = trips * 2 * this.f(`dist_${band}`)
      const kg = km * this.f(`flight_${band}`)
      const name = { short: 'Short flights (under 500 km)', medium: 'Flights (500 to 1,500 km)', long: 'Long flights (over 1,500 km)' }[band]
      this.add('travel', `flight_${band}`, name, kg,
        `${fmt(trips, 1)} return trips × 2 × ${fmt(this.f(`dist_${band}`))} km = ${fmt(km)} km × ${this.f(`flight_${band}`)} kg/passenger-km = ${fmt(kg)} kg`,
        [`dist_${band}`, `flight_${band}`], km * this.price('fare_flight'))
    }
    const trainF = i.trainClass === 'ac' ? 'train_ac' : 'train_sleeper'
    const trainKm = num(i.trainKm)
    this.add('travel', 'train', 'Intercity train', trainKm * this.f(trainF),
      `${fmt(trainKm)} km × ${this.f(trainF)} kg/passenger-km = ${fmt(trainKm * this.f(trainF))} kg`, [trainF],
      trainKm * this.price(i.trainClass === 'ac' ? 'fare_train_ac' : 'fare_train_sleeper'))
    const busKm = num(i.busKm)
    this.add('travel', 'intercity_bus', 'Intercity bus', busKm * this.f('pkm_intercity_bus'),
      `${fmt(busKm)} km × ${this.f('pkm_intercity_bus')} kg/passenger-km = ${fmt(busKm * this.f('pkm_intercity_bus'))} kg`,
      ['pkm_intercity_bus'], busKm * this.price('fare_intercity_bus'))
    const carKm = num(i.carTripKm)
    this.add('travel', 'car_trips', 'Intercity car trips', carKm * this.f('car_trip_km'),
      `${fmt(carKm)} km × ${this.f('car_trip_km')} kg/km = ${fmt(carKm * this.f('car_trip_km'))} kg`,
      ['car_trip_km'], (carKm / 15) * this.price('petrol'))
  }

  energy(i) {
    const pp = perPerson(i.household)
    const people = Math.max(1, Math.round(num(i.household)) || 1)
    const solar = Math.min(100, num(i.solarShare)) / 100
    const grid = this.f('grid')
    const acKwh = this.f('ac_kw') * num(i.acHours) * num(i.acMonths) * DAYS_PER_MONTH
    const acCut = Math.min(0.3, num(i.acRaise) * this.f('ac_saving_per_deg'))
    const fanKwh = num(i.fanCount) * num(i.fanHours) * this.f('fan_kw') * 240
    const fanCut = i.bldc ? this.f('bldc_saving') : 0
    const standby = i.standbyCut ? 1 - this.f('standby_share') : 1
    const perKwh = (kwh) => pp(kwh) * (1 - solar) // closure over household and solar share
    const solarText = solar > 0 ? ` × (1 − ${fmt(solar * 100)}% solar)` : ''

    if (i.elecMethod === 'appliances') {
      const parts = [
        ['ac', 'Air conditioner', acKwh * (1 - acCut), `${this.f('ac_kw')} kW × ${fmt(num(i.acHours), 1)} h × ${fmt(num(i.acMonths) * 30)} days`, 'ac_kw'],
        ['fans', 'Ceiling fans', fanKwh * (1 - fanCut), `${fmt(num(i.fanCount))} fans × ${this.f('fan_kw')} kW × ${fmt(num(i.fanHours), 1)} h × 240 days`, 'fan_kw'],
        ['cooler', 'Air cooler', this.f('cooler_kw') * num(i.coolerHours) * 120, `${this.f('cooler_kw')} kW × ${fmt(num(i.coolerHours), 1)} h × 120 days`, 'cooler_kw'],
        ['geyser', 'Geyser', this.f('geyser_kw') * num(i.geyserHours) * 120, `${this.f('geyser_kw')} kW × ${fmt(num(i.geyserHours), 1)} h × 120 days`, 'geyser_kw'],
        ['fridge', 'Refrigerator', i.fridge ? this.f('fridge_kwh_day') * 365 : 0, `${this.f('fridge_kwh_day')} kWh × 365 days`, 'fridge_kwh_day'],
        ['washing', 'Washing machine', this.f('wash_kwh_load') * num(i.washLoadsPerWeek) * WEEKS, `${fmt(num(i.washLoadsPerWeek))} loads × 52 weeks × ${this.f('wash_kwh_load')} kWh`, 'wash_kwh_load'],
        ['tv', 'Television', this.f('tv_kw') * num(i.tvHours) * 365, `${this.f('tv_kw')} kW × ${fmt(num(i.tvHours), 1)} h × 365 days`, 'tv_kw'],
        ['laptop', 'Laptop', this.f('laptop_kw') * num(i.laptopHours) * 365, `${this.f('laptop_kw')} kW × ${fmt(num(i.laptopHours), 1)} h × 365 days`, 'laptop_kw'],
        ['lights', 'Lights', this.f('lights_kw') * num(i.lightsHours) * 365, `${this.f('lights_kw')} kW × ${fmt(num(i.lightsHours), 1)} h × 365 days`, 'lights_kw'],
      ]
      for (const [id, label, rawKwh, how, fid] of parts) {
        const kwh = rawKwh * standby
        const kg = perKwh(kwh) * grid
        this.add('energy', `elec_${id}`, label, kg,
          `${how} = ${fmt(kwh)} kWh ÷ ${people} people${solarText} × ${grid} kg/kWh = ${fmt(kg)} kg`,
          [fid, 'grid'], perKwh(kwh) * this.price('electricity'))
      }
    } else {
      const billKwh = num(i.kwhPerMonth) * 12
      const kwh = Math.max(0, (billKwh - acKwh * acCut - fanKwh * fanCut) * standby)
      const kg = perKwh(kwh) * grid
      const saved = billKwh - kwh > 0.5 ? ` (after saving ${fmt(billKwh - kwh)} kWh)` : ''
      this.add('energy', 'electricity', 'Electricity', kg,
        `${fmt(num(i.kwhPerMonth))} kWh/month × 12 = ${fmt(billKwh)} kWh${saved} ÷ ${people} people${solarText} × ${grid} kg/kWh = ${fmt(kg)} kg`,
        ['grid'], perKwh(kwh) * this.price('electricity'))
    }

    const cylinders = num(i.lpgPerMonth) * 12
    const lpgKg = pp(cylinders * this.f('lpg_cylinder_kg') * this.f('lpg'))
    this.add('energy', 'lpg', 'LPG cooking', lpgKg,
      `${fmt(num(i.lpgPerMonth), 2)} cylinders/month × 12 × ${this.f('lpg_cylinder_kg')} kg × ${this.f('lpg')} kg CO₂/kg ÷ ${people} people = ${fmt(lpgKg, 1)} kg`,
      ['lpg_cylinder_kg', 'lpg'], pp(cylinders * this.price('lpg_cylinder')))
    const scm = num(i.pngPerMonth) * 12
    this.add('energy', 'png', 'Piped gas (PNG)', pp(scm * this.f('png')),
      `${fmt(scm)} scm/year × ${this.f('png')} kg/scm ÷ ${people} people = ${fmt(pp(scm * this.f('png')))} kg`,
      ['png'], pp(scm * this.price('png')))
    const litres = num(i.genLitresPerMonth) * 12
    this.add('energy', 'generator', 'Generator / inverter diesel', pp(litres * this.f('diesel')),
      `${fmt(litres)} L/year × ${this.f('diesel')} kg/L ÷ ${people} people = ${fmt(pp(litres * this.f('diesel')))} kg`,
      ['diesel'], pp(litres * this.price('diesel')))
  }

  food(i) {
    const keep = 1 - Math.min(7, num(i.meatFreeDays)) / 7
    const chicken = num(i.chicken) * keep
    const fish = num(i.fish) * keep
    const red = num(i.redMeat) * keep
    // 14 main meals a week; meat or fish servings replace plant-based meals.
    const plant = Math.max(0, 14 - chicken - fish - red)
    const start = this.lines.length
    const items = [
      ['plant', 'Plant-based meals', plant, 'meal_plant'],
      ['dairy', 'Milk and curd', num(i.dairy), 'serv_dairy'],
      ['paneer', 'Paneer and cheese', num(i.paneer), 'serv_paneer'],
      ['eggs', 'Eggs', num(i.eggs), 'serv_eggs'],
      ['chicken', 'Chicken', chicken, 'serv_chicken'],
      ['fish', 'Fish', fish, 'serv_fish'],
      ['red_meat', 'Mutton and beef', red, 'serv_red_meat'],
      ['packaged', 'Packaged food', num(i.packaged), 'serv_packaged'],
      ['delivery', 'Delivery orders', num(i.deliveryPerWeek), 'delivery_order'],
    ]
    for (const [id, label, perWeek, fid] of items) {
      const kg = perWeek * WEEKS * this.f(fid)
      this.add('food', id, label, kg, `${fmt(perWeek, 1)} per week × 52 × ${this.f(fid)} kg = ${fmt(kg)} kg`, [fid],
        perWeek * WEEKS * this.price(fid))
    }
    const wasteId = { some: 'waste_some', alot: 'waste_alot' }[i.foodWaste]
    if (wasteId) {
      const foodLines = this.lines.slice(start)
      const foodKg = foodLines.reduce((s, l) => s + l.kg, 0)
      const foodRs = foodLines.reduce((s, l) => s + l.rupees, 0)
      const kg = foodKg * this.f(wasteId)
      this.add('food', 'food_waste', 'Food waste', kg,
        `${fmt(foodKg)} kg food footprint × ${fmt(this.f(wasteId) * 100)}% wasted = ${fmt(kg)} kg`, [wasteId], foodRs * this.f(wasteId))
    }
  }

  shopping(i) {
    const items = num(i.clothesPerMonth) * 12
    const reuse = Math.min(100, num(i.secondHandPct)) / 100
    const clothesKg = items * this.f('clothing_item') * (1 - reuse * this.f('reuse_discount'))
    this.add('shopping', 'clothes', 'Clothes', clothesKg,
      `${fmt(items)} items × ${this.f('clothing_item')} kg × (1 − ${fmt(reuse * 100)}% second-hand × ${this.f('reuse_discount')}) = ${fmt(clothesKg)} kg`,
      ['clothing_item', 'reuse_discount'], items * this.price('clothing_item') * (1 - reuse * (1 - this.price('second_hand_share'))))
    const devices = num(i.electronicsPerYear)
    this.add('shopping', 'electronics', 'Electronics', devices * this.f('electronics_item'),
      `${fmt(devices, 1)} devices × ${this.f('electronics_item')} kg = ${fmt(devices * this.f('electronics_item'))} kg`,
      ['electronics_item'], devices * this.price('electronics_item'))
    const parcels = num(i.parcelsPerMonth) * 12
    this.add('shopping', 'parcels', 'Online parcels', parcels * this.f('parcel'),
      `${fmt(parcels)} parcels × ${this.f('parcel')} kg = ${fmt(parcels * this.f('parcel'))} kg`, ['parcel'])
    const wasteF = i.compost ? 'waste_composted' : i.segregate ? 'waste_segregated' : 'waste_mixed'
    const wasteKg = num(i.wasteKgPerWeek) * WEEKS
    this.add('shopping', 'waste', 'Household waste', wasteKg * this.f(wasteF),
      `${fmt(num(i.wasteKgPerWeek), 1)} kg/week × 52 = ${fmt(wasteKg)} kg × ${this.f(wasteF)} kg/kg = ${fmt(wasteKg * this.f(wasteF))} kg`, [wasteF])
  }

  digital(i) {
    const cut = Math.min(1, num(i.streamingCut))
    const hours = num(i.streamingHours) * 365 * (1 - cut)
    this.add('digital', 'streaming', 'Video streaming', hours * this.f('streaming_hour'),
      `${fmt(num(i.streamingHours), 1)} h/day × 365${cut ? ` × (1 − ${fmt(cut * 100)}% lower quality)` : ''} = ${fmt(hours)} h × ${this.f('streaming_hour')} kg/h = ${fmt(hours * this.f('streaming_hour'))} kg`,
      ['streaming_hour'])
    const gaming = num(i.gamingHours) * 365
    this.add('digital', 'gaming', 'Gaming', gaming * this.f('gaming_hour'),
      `${fmt(num(i.gamingHours), 1)} h/day × 365 = ${fmt(gaming)} h × ${this.f('gaming_hour')} kg/h = ${fmt(gaming * this.f('gaming_hour'))} kg`,
      ['gaming_hour'])
  }

  run(inputs) {
    this.lines = []
    this.transport(inputs)
    this.travel(inputs)
    this.energy(inputs)
    this.food(inputs)
    this.shopping(inputs)
    this.digital(inputs)
    return this.lines
  }
}

const sum = (list, key) => list.reduce((s, x) => s + x[key], 0)

// FR-10: total per year, month and day, per category and per activity.
export function calculate(inputs, data) {
  const lines = new FootprintCalculator(data).run(inputs || {})
  const total = sum(lines, 'kg')
  const byCategory = CATEGORIES.map((c) => {
    const own = lines.filter((l) => l.category === c.id)
    return { ...c, kg: sum(own, 'kg'), rupees: sum(own, 'rupees'), share: total ? sum(own, 'kg') / total : 0 }
  })
  const top = [...lines].sort((a, b) => b.kg - a.kg).slice(0, 5)
  return { total, perMonth: total / 12, perDay: total / 365, cost: sum(lines, 'rupees'), byCategory, lines, top }
}

// Accuracy range: Quick Mode about ±25-30%, Detailed about ±10-15%, narrowing as more questions are answered.
export function estimateRange(total, mode, accuracy) {
  const a = Math.min(1, Math.max(0, accuracy || 0))
  const pct = mode === 'detailed' ? 0.15 - 0.05 * a : 0.3 - 0.05 * a
  return { low: total * (1 - pct), high: total * (1 + pct), pct }
}

// F17 Eco-grade, based on tonnes per year.
export function ecoGrade(total) {
  const t = total / 1000
  if (t < 1.5) return { grade: 'A', text: 'Excellent: well below the 2030 target' }
  if (t < 2.3) return { grade: 'B', text: 'Good: within the 2030 sustainable target' }
  if (t < 3.5) return { grade: 'C', text: 'Average: above the 2030 target' }
  if (t < 5) return { grade: 'D', text: 'High: above the world average range' }
  return { grade: 'E', text: 'Very high: several times the target' }
}

// FR-18 hotspot sentence.
export function hotspot(result) {
  if (!result.total) return 'Enter a few activities to see your biggest hotspot.'
  const cat = [...result.byCategory].sort((a, b) => b.kg - a.kg)[0]
  const main = result.lines.filter((l) => l.category === cat.id).sort((a, b) => b.kg - a.kg)[0]
  return `${cat.label} is your biggest hotspot at ${Math.round(cat.share * 100)}%, mostly ${main.label.toLowerCase()}.`
}

// FR-19 real-life equivalents.
export function equivalents(total, data) {
  const e = data.equivalents
  return [
    { id: 'trees', value: total / e.tree_kg_year, unit: 'trees', text: 'working for a full year to absorb it', maths: `${fmt(total)} kg ÷ ${e.tree_kg_year} kg per tree per year` },
    { id: 'km', value: total / e.car_kg_km, unit: 'km', text: 'driven in a petrol car', maths: `${fmt(total)} kg ÷ ${e.car_kg_km} kg per km` },
    { id: 'lpg', value: total / (data.factors.lpg_cylinder_kg.value * data.factors.lpg.value), unit: 'LPG cylinders', text: 'burnt in a kitchen', maths: `${fmt(total)} kg ÷ (14.2 kg × 3.0 kg CO₂/kg)` },
    { id: 'flights', value: total / e.flight_del_bom_kg, unit: 'flights', text: 'from Delhi to Mumbai (one way)', maths: `${fmt(total)} kg ÷ ${e.flight_del_bom_kg} kg per flight` },
  ]
}

// F16 trend: least-squares line through (index, value) and a forecast of the next n points.
export function linearRegression(values) {
  const n = values.length
  if (n < 2) return { slope: 0, intercept: values[0] || 0 }
  const xs = values.map((_, k) => k)
  const mx = (n - 1) / 2
  const my = values.reduce((s, v) => s + v, 0) / n
  let num2 = 0
  let den = 0
  xs.forEach((x, k) => {
    num2 += (x - mx) * (values[k] - my)
    den += (x - mx) ** 2
  })
  const slope = num2 / den
  return { slope, intercept: my - slope * mx }
}

export function forecast(values, steps = 3) {
  const { slope, intercept } = linearRegression(values)
  return Array.from({ length: steps }, (_, k) => Math.max(0, intercept + slope * (values.length + k)))
}
