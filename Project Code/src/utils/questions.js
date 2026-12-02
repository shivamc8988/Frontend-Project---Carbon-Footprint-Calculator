// questions.js - the wizard questions, persona presets and diet presets (PRD 8.1 and 8.2).
// Every question is plain data, so adding a question needs no change to the wizard component.

export const STEPS = [
  { id: 'transport', title: 'Daily transport', hint: 'How you get to college, work or the market on a normal day.' },
  { id: 'travel', title: 'Long-distance travel', hint: 'Trips out of the city over a whole year.' },
  { id: 'energy', title: 'Home energy', hint: 'Electricity and cooking fuel. Shared values are split by household size.' },
  { id: 'food', title: 'Food', hint: 'What you eat in a typical week.' },
  { id: 'shopping', title: 'Shopping, waste & digital', hint: 'Things you buy, throw away and stream.' },
]

const own = (i) => i.commuteMode === 'car' || i.commuteMode === 'two_wheeler'
const bill = (i) => i.elecMethod !== 'appliances'
const appliances = (i) => i.elecMethod === 'appliances'

export const QUESTIONS = [
  // transport
  { id: 'commuteMode', step: 'transport', quick: true, type: 'select', label: 'Main way you commute', options: [
    ['walk', 'Walk or cycle'], ['ebike', 'E-bike / e-scooter'], ['two_wheeler', 'Two-wheeler (petrol)'], ['car', 'Car'],
    ['auto', 'Auto / e-rickshaw'], ['bus', 'City bus'], ['metro', 'Metro'], ['local_train', 'Local train'], ['cab', 'Cab (Ola / Uber)']] },
  { id: 'kmPerDay', step: 'transport', quick: true, type: 'number', label: 'Distance per day (both ways)', unit: 'km', max: 300, placeholder: 'e.g. 12', showIf: (i) => i.commuteMode !== 'walk' },
  { id: 'daysPerWeek', step: 'transport', quick: true, type: 'number', label: 'Commute days per week', unit: 'days', max: 7, integer: true, placeholder: 'e.g. 5', showIf: (i) => i.commuteMode !== 'walk' },
  { id: 'fuel', step: 'transport', type: 'select', label: 'Car fuel', options: [['petrol', 'Petrol'], ['diesel', 'Diesel'], ['cng', 'CNG'], ['electric', 'Electric']], showIf: (i) => i.commuteMode === 'car' },
  { id: 'mileage', step: 'transport', type: 'number', label: 'Mileage', unit: 'km per litre (km/kg for CNG)', max: 150, min: 1, placeholder: 'e.g. 15', showIf: (i) => own(i) && i.fuel !== 'electric' },
  { id: 'sharing', step: 'transport', type: 'number', label: 'People sharing the ride', unit: 'people', max: 8, min: 1, integer: true, placeholder: 'e.g. 1', showIf: own },
  // long-distance travel
  { id: 'shortFlights', step: 'travel', type: 'number', label: 'Short flights (under 500 km)', unit: 'return trips / year', max: 100, placeholder: 'e.g. 0' },
  { id: 'mediumFlights', step: 'travel', quick: true, type: 'number', label: 'Flights of 500 to 1,500 km', unit: 'return trips / year', max: 100, placeholder: 'e.g. 1', help: 'For example Delhi to Mumbai and back counts as 1.' },
  { id: 'longFlights', step: 'travel', type: 'number', label: 'Long flights (over 1,500 km)', unit: 'return trips / year', max: 100, placeholder: 'e.g. 0' },
  { id: 'trainKm', step: 'travel', type: 'number', label: 'Intercity train travel', unit: 'km / year', max: 100000, placeholder: 'e.g. 2000' },
  { id: 'trainClass', step: 'travel', type: 'select', label: 'Usual train class', options: [['sleeper', 'Sleeper / general'], ['ac', 'AC class']] },
  { id: 'busKm', step: 'travel', type: 'number', label: 'Intercity bus travel', unit: 'km / year', max: 100000, placeholder: 'e.g. 500' },
  { id: 'carTripKm', step: 'travel', type: 'number', label: 'Intercity car trips', unit: 'km / year', max: 100000, placeholder: 'e.g. 0' },
  // home energy
  { id: 'elecMethod', step: 'energy', type: 'select', label: 'How to estimate electricity', options: [['bill', 'From my bill (units)'], ['appliances', 'Appliance estimator']] },
  { id: 'kwhPerMonth', step: 'energy', quick: true, type: 'number', label: 'Electricity used by your home', unit: 'units (kWh) / month', max: 5000, placeholder: 'e.g. 150', help: 'Shown as "units consumed" on the bill.', showIf: bill },
  { id: 'acHours', step: 'energy', type: 'number', label: 'AC use on a summer day', unit: 'hours / day', max: 24, placeholder: 'e.g. 6' },
  { id: 'acMonths', step: 'energy', type: 'number', label: 'Months the AC is used', unit: 'months / year', max: 12, placeholder: 'e.g. 4' },
  { id: 'acSetpoint', step: 'energy', type: 'number', label: 'AC temperature setting', unit: '°C', min: 16, max: 30, placeholder: 'e.g. 24' },
  { id: 'fanCount', step: 'energy', type: 'number', label: 'Ceiling fans in use', unit: 'fans', max: 20, integer: true, placeholder: 'e.g. 2' },
  { id: 'fanHours', step: 'energy', type: 'number', label: 'Fan hours per day', unit: 'hours / day', max: 24, placeholder: 'e.g. 8' },
  { id: 'coolerHours', step: 'energy', type: 'number', label: 'Air cooler', unit: 'hours / day', max: 24, showIf: appliances },
  { id: 'geyserHours', step: 'energy', type: 'number', label: 'Geyser (winter)', unit: 'hours / day', max: 24, showIf: appliances },
  { id: 'fridge', step: 'energy', type: 'toggle', label: 'Refrigerator at home', showIf: appliances },
  { id: 'washLoadsPerWeek', step: 'energy', type: 'number', label: 'Washing machine', unit: 'loads / week', max: 30, showIf: appliances },
  { id: 'tvHours', step: 'energy', type: 'number', label: 'Television', unit: 'hours / day', max: 24, showIf: appliances },
  { id: 'laptopHours', step: 'energy', type: 'number', label: 'Laptop', unit: 'hours / day', max: 24, showIf: appliances },
  { id: 'lightsHours', step: 'energy', type: 'number', label: 'Lights', unit: 'hours / day', max: 24, showIf: appliances },
  { id: 'lpgPerMonth', step: 'energy', quick: true, type: 'number', label: 'LPG cylinders used by your home', unit: 'cylinders / month', max: 10, placeholder: 'e.g. 0.5', help: 'One cylinder every two months = 0.5. Enter 0 if you eat in a mess.' },
  { id: 'pngPerMonth', step: 'energy', type: 'number', label: 'Piped gas (PNG)', unit: 'scm / month', max: 500, placeholder: 'e.g. 0' },
  { id: 'genLitresPerMonth', step: 'energy', type: 'number', label: 'Diesel for generator', unit: 'litres / month', max: 500, placeholder: 'e.g. 0' },
  { id: 'solarShare', step: 'energy', type: 'number', label: 'Share of electricity from rooftop solar', unit: '%', max: 100, placeholder: 'e.g. 0' },
  // food
  { id: 'diet', step: 'food', quick: true, type: 'select', label: 'Your diet', options: [['vegan', 'Vegan'], ['veg', 'Vegetarian'], ['eggetarian', 'Eggetarian'], ['nonveg', 'Non-vegetarian']], help: 'Choosing a diet fills in typical weekly servings below.' },
  { id: 'dairy', step: 'food', type: 'number', label: 'Milk or curd (200 ml glass/bowl)', unit: 'servings / week', max: 70 },
  { id: 'paneer', step: 'food', type: 'number', label: 'Paneer or cheese (100 g)', unit: 'servings / week', max: 30 },
  { id: 'eggs', step: 'food', type: 'number', label: 'Eggs (2 per serving)', unit: 'servings / week', max: 30 },
  { id: 'chicken', step: 'food', type: 'number', label: 'Chicken', unit: 'servings / week', max: 14 },
  { id: 'fish', step: 'food', type: 'number', label: 'Fish', unit: 'servings / week', max: 14 },
  { id: 'redMeat', step: 'food', type: 'number', label: 'Mutton or beef', unit: 'servings / week', max: 14 },
  { id: 'packaged', step: 'food', type: 'number', label: 'Packaged snacks and drinks', unit: 'packs / week', max: 70 },
  { id: 'deliveryPerWeek', step: 'food', quick: true, type: 'number', label: 'Food delivery or eating-out orders', unit: 'orders / week', max: 50, placeholder: 'e.g. 2' },
  { id: 'foodWaste', step: 'food', type: 'select', label: 'Food you throw away', options: [['none', 'Almost none'], ['some', 'Some'], ['alot', 'A lot']] },
  // shopping, waste and digital
  { id: 'clothesPerMonth', step: 'shopping', type: 'number', label: 'New clothes bought', unit: 'items / month', max: 50, placeholder: 'e.g. 1' },
  { id: 'secondHandPct', step: 'shopping', type: 'number', label: 'Share bought second-hand or repaired', unit: '%', max: 100, placeholder: 'e.g. 0' },
  { id: 'electronicsPerYear', step: 'shopping', type: 'number', label: 'Phones, laptops or gadgets bought', unit: 'items / year', max: 20, placeholder: 'e.g. 0.5' },
  { id: 'parcelsPerMonth', step: 'shopping', type: 'number', label: 'Online parcels received', unit: 'parcels / month', max: 200, placeholder: 'e.g. 4' },
  { id: 'wasteKgPerWeek', step: 'shopping', type: 'number', label: 'Your share of household waste', unit: 'kg / week', max: 50, placeholder: 'e.g. 3' },
  { id: 'segregate', step: 'shopping', type: 'toggle', label: 'I segregate wet and dry waste' },
  { id: 'compost', step: 'shopping', type: 'toggle', label: 'Kitchen scraps are composted' },
  { id: 'streamingHours', step: 'shopping', quick: true, type: 'number', label: 'Video streaming (YouTube, OTT, reels)', unit: 'hours / day', max: 24, placeholder: 'e.g. 2', help: 'Digital numbers are rough and marked low confidence.' },
  { id: 'gamingHours', step: 'shopping', type: 'number', label: 'Gaming', unit: 'hours / day', max: 24, placeholder: 'e.g. 0.5' },
]

export const DIET_PRESETS = {
  vegan: { dairy: 0, paneer: 0, eggs: 0, chicken: 0, fish: 0, redMeat: 0 },
  veg: { dairy: 7, paneer: 1, eggs: 0, chicken: 0, fish: 0, redMeat: 0 },
  eggetarian: { dairy: 7, paneer: 1, eggs: 3, chicken: 0, fish: 0, redMeat: 0 },
  nonveg: { dairy: 5, paneer: 1, eggs: 3, chicken: 3, fish: 1, redMeat: 1 },
}

// Neutral starting values used for anything not answered ("assumed", FR-9).
const BASE = {
  household: 1, commuteMode: 'bus', kmPerDay: 10, daysPerWeek: 5, fuel: 'petrol', mileage: 15, sharing: 1,
  shortFlights: 0, mediumFlights: 0, longFlights: 0, trainKm: 1500, trainClass: 'sleeper', busKm: 300, carTripKm: 0,
  elecMethod: 'bill', kwhPerMonth: 120, acHours: 0, acMonths: 0, acSetpoint: 24, fanCount: 2, fanHours: 8,
  coolerHours: 0, geyserHours: 0.5, fridge: true, washLoadsPerWeek: 3, tvHours: 2, laptopHours: 3, lightsHours: 5,
  lpgPerMonth: 0.5, pngPerMonth: 0, genLitresPerMonth: 0, solarShare: 0,
  diet: 'veg', ...DIET_PRESETS.veg, packaged: 3, deliveryPerWeek: 1, foodWaste: 'some',
  clothesPerMonth: 1, secondHandPct: 0, electronicsPerYear: 0.5, parcelsPerMonth: 3, wasteKgPerWeek: 3, segregate: false, compost: false,
  streamingHours: 2, gamingHours: 0.5,
}

// F15 persona presets: sensible defaults for three typical users (PRD section 4).
export const PERSONAS = {
  student: {
    label: 'Student', blurb: 'Hostel or home, bus or metro, mess food, laptop and streaming.',
    values: { ...BASE, commuteMode: 'bus', kmPerDay: 8, daysPerWeek: 6, kwhPerMonth: 60, fanCount: 1, fanHours: 10, lpgPerMonth: 0,
      diet: 'veg', ...DIET_PRESETS.veg, packaged: 5, deliveryPerWeek: 3, trainKm: 3000, parcelsPerMonth: 3, wasteKgPerWeek: 2,
      streamingHours: 3, gamingHours: 1 },
  },
  professional: {
    label: 'Professional', blurb: 'Metro city, car or two-wheeler, AC, some flights, online orders.',
    values: { ...BASE, household: 2, commuteMode: 'car', kmPerDay: 18, daysPerWeek: 5, fuel: 'petrol', mileage: 15, kwhPerMonth: 250,
      acHours: 8, acMonths: 5, acSetpoint: 22, fanCount: 2, lpgPerMonth: 0.5, diet: 'nonveg', ...DIET_PRESETS.nonveg, deliveryPerWeek: 3,
      shortFlights: 1, mediumFlights: 2, trainKm: 1000, trainClass: 'ac', clothesPerMonth: 2, electronicsPerYear: 1, parcelsPerMonth: 6 },
  },
  household: {
    label: 'Household', blurb: 'Family home, LPG cooking, two-wheeler, festival shopping.',
    values: { ...BASE, household: 4, commuteMode: 'two_wheeler', kmPerDay: 10, daysPerWeek: 6, mileage: 45, kwhPerMonth: 300,
      acHours: 6, acMonths: 4, fanCount: 4, fanHours: 10, lpgPerMonth: 1, diet: 'veg', ...DIET_PRESETS.veg, deliveryPerWeek: 1,
      trainKm: 2000, clothesPerMonth: 1, parcelsPerMonth: 4, wasteKgPerWeek: 3, streamingHours: 2 },
  },
}

export const visibleQuestions = (inputs, mode, step) =>
  QUESTIONS.filter((q) => (!step || q.step === step) && (mode === 'detailed' || q.quick) && (!q.showIf || q.showIf(inputs)))

// Accuracy Meter (F8): share of visible questions the user actually answered instead of leaving the default.
export function accuracyOf(inputs, mode, touched) {
  const visible = visibleQuestions(inputs, mode)
  if (!visible.length) return 0
  const answered = visible.filter((q) => touched.includes(q.id)).length
  return answered / visible.length
}
