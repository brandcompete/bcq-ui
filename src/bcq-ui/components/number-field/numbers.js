// number helpers of bc-number-field: locale formatting and parsing (Intl.NumberFormat, no library), and stepping

// the number of decimals of a number as written, e.g. 0.25 -> 2, 1e-7 -> 7
export function decimalsOf (number) {
  if (!Number.isFinite(number)) {
    return 0
  }
  const text = String(number)
  const exponent = text.match(/e-(\d+)$/)
  if (exponent) {
    const mantissa = text.split('e')[0]
    return parseInt(exponent[1], 10) + (mantissa.split('.')[1] || '').length
  }
  return (text.split('.')[1] || '').length
}

// rounded to a number of decimals without the binary noise of 0.1 + 0.2
export function roundTo (number, decimals) {
  return Number(Math.round(Number(`${number}e${decimals}`)) + `e-${decimals}`)
}

export function clamp (number, min, max) {
  let result = number
  if (typeof min === 'number' && result < min) {
    result = min
  }
  if (typeof max === 'number' && result > max) {
    result = max
  }
  return result
}

// the formatter for a locale and Intl options; at least as many decimals as the step has, so stepping by 0.25 shows them
export function makeFormatter (locale, options = {}, minimumDecimals = 0) {
  const formatter = new Intl.NumberFormat(locale, options)
  const resolved = formatter.resolvedOptions()
  if (options.maximumFractionDigits === undefined && resolved.maximumFractionDigits < minimumDecimals) {
    return new Intl.NumberFormat(locale, {
      ...options,
      maximumFractionDigits: minimumDecimals
    })
  }
  return formatter
}

// the locale's decimal and group separators, read from a formatted sample
export function separators (formatter) {
  const parts = formatter.formatToParts(-12345.6)
  const find = type => (parts.find(part => part.type === type) || {}).value
  return {
    decimal: find('decimal') || '.',
    group: find('group') || ','
  }
}

// spaces, no-break spaces and narrow no-break spaces (escaped, so they stay visible in the source)
const SPACE = /[\s\u00a0\u202f]/
const SPACES = /[\s\u00a0\u202f]/g

// typed text -> { valid, value }: the group separators are dropped, the decimal separator becomes a dot, other characters
// (currency symbols, percent signs, units) are ignored; percent formats divide by 100. An empty text is valid (null)
export function parseNumber (text, formatter) {
  const trimmed = String(text ?? '').trim()
  if (!trimmed) {
    return { valid: true, value: null }
  }
  const { decimal, group } = separators(formatter)
  let normalized = trimmed
  // spaces are groups in many locales (fr: a narrow no-break space); a typed plain space counts as well
  if (SPACE.test(group)) {
    normalized = normalized.replace(SPACES, '')
  }
  normalized = normalized.split(group).join('')
  normalized = normalized.split(decimal).join('.')
  // the minus sign (U+2212) of some locales, and a hyphen anywhere before the digits
  const negative = /^[^\d]*[-\u2212]/.test(normalized)
  normalized = normalized.replace(/[^\d.]/g, '')
  if (!/^\d*\.?\d*$/.test(normalized) || !/\d/.test(normalized)) {
    return { valid: false, value: null }
  }
  let value = Number(normalized) * (negative ? -1 : 1)
  if (formatter.resolvedOptions().style === 'percent') {
    value = value / 100
  }
  return Number.isFinite(value) ? { valid: true, value } : { valid: false, value: null }
}

// the next value on the step grid (anchored at base, usually min or 0) in a direction: a value between two steps goes
// to the next one in that direction, as <input type="number"> does
export function stepValue (value, direction, step, base = 0) {
  const decimals = Math.max(decimalsOf(step), decimalsOf(base), decimalsOf(value))
  const position = roundTo((value - base) / step, 9)
  const index = direction > 0 ? Math.floor(position) + 1 : Math.ceil(position) - 1
  return roundTo(base + index * step, decimals)
}
