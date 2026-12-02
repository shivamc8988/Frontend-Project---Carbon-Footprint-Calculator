// validate.js - input validation (FR-5): numbers only, no negatives, sensible maximums.

export function validateNumber(raw, rule = {}) {
  const text = String(raw ?? '').trim()
  const { min = 0, max = Infinity, integer = false, unit = '' } = rule
  if (text === '') return { ok: false, empty: true, error: 'This field is empty, so a typical value is assumed.' }
  if (!/^-?\d*\.?\d+$/.test(text)) return { ok: false, error: 'Please enter a number only (for example 12 or 0.5).' }
  const value = Number(text)
  if (value < 0) return { ok: false, error: 'The value cannot be negative.' }
  if (value < min) return { ok: false, error: `The smallest allowed value is ${min}${unit ? ` ${unit}` : ''}.` }
  if (value > max) return { ok: false, error: `That looks too high. The maximum allowed is ${max.toLocaleString('en-IN')}${unit ? ` ${unit}` : ''}.` }
  if (integer && !Number.isInteger(value)) return { ok: false, error: 'Please enter a whole number.' }
  return { ok: true, value }
}

export function validateHousehold(raw) {
  return validateNumber(raw, { min: 1, max: 20, integer: true, unit: 'people' })
}
