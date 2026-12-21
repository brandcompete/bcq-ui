// date helpers shared by bc-calendar and bc-date-picker: dates are ISO strings ('2026-12-02'), no date library

export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
export const ISO_MONTH = /^\d{4}-\d{2}$/

export const pad = value => String(value).padStart(2, '0')

// local dates only: new Date('2026-12-02') would be UTC midnight, i.e. the previous day west of Greenwich
export const toDate = iso => {
  const [year, month, day] = iso.split('-').map(part => parseInt(part, 10))
  return new Date(year, month - 1, day || 1)
}

export const toIso = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const daysInMonth = (year, month) => new Date(year, month, 0).getDate()

export const addDays = (iso, days) => {
  const date = toDate(iso)
  date.setDate(date.getDate() + days)
  return toIso(date)
}

// keeps the day of month where possible: jan 31 + 1 month = feb 28/29
export const addMonths = (iso, months) => {
  const date = toDate(iso)
  const day = date.getDate()
  date.setDate(1)
  date.setMonth(date.getMonth() + months)
  date.setDate(Math.min(day, daysInMonth(date.getFullYear(), date.getMonth() + 1)))
  return toIso(date)
}

// iso 8601 week number of the week containing the given date
export const isoWeek = date => {
  const thursday = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 3 - (date.getDay() + 6) % 7)
  const firstThursday = new Date(thursday.getFullYear(), 0, 4)
  return 1 + Math.round(((thursday - firstThursday) / 86400000 - 3 + (firstThursday.getDay() + 6) % 7) / 7)
}

// format tokens, longest first so 'yyyy' wins over 'yy', 'MMMM' (month name) over 'MMM' (short month name) over
// 'MM', and 'dd' over 'd'
const TOKENS = /yyyy|yy|MMMM|MMM|MM|M|dd|d/g

// whether a format has month names (no fixed number of digits, e.g. for an input mask)
export const hasMonthNames = format => /MMM/.test(format || '')

// the 12 month names of a locale, 'long' or 'short'; inDate: as written next to a day number (some languages
// inflect them there, e.g. Russian 'января' rather than 'январь')
const monthNames = (locale, style, inDate) => {
  const format = new Intl.DateTimeFormat(locale || undefined, inDate ? { day: 'numeric', month: style } : { month: style })
  return Array.from({ length: 12 }, (item, index) => {
    const part = format.formatToParts(new Date(2026, index, 15)).find(entry => entry.type === 'month')
    return part ? part.value : String(index + 1)
  })
}

// month names compare without case and dots ('Jan.' = 'jan')
const nameKey = name => name.toLocaleLowerCase().replace(/\./g, '')

// a typed month name (long or short, either form) -> 1-12, or null
const monthFromName = (name, locale) => {
  const key = nameKey(name)
  const found = [['long', false], ['long', true], ['short', false], ['short', true]].map(([style, inDate]) => {
    return monthNames(locale, style, inDate).findIndex(entry => nameKey(entry) === key)
  }).find(index => index >= 0)
  return found === undefined ? null : found + 1
}

// a locale's numeric pattern of the given date parts
const localePattern = (locale, options) => {
  const parts = new Intl.DateTimeFormat(locale || undefined, options).formatToParts(new Date(2026, 10, 22))
  const tokens = {
    year: 'yyyy',
    month: 'MM',
    day: 'dd'
  }
  // literals are kept, without the invisible direction marks some locales add
  return parts.map(part => tokens[part.type] || part.value.replace(/[‎‏]/g, '')).join('')
}

// the locale's numeric date pattern, e.g. 'dd.MM.yyyy' for de-DE, 'MM/dd/yyyy' for en-US, 'dd/MM/yyyy' for en-GB
export const localeFormat = locale => localePattern(locale, { year: 'numeric', month: '2-digit', day: '2-digit' })

// the locale's numeric month-year pattern, e.g. 'MM.yyyy' for de-DE, 'MM/yyyy' for en-US, 'yyyy-MM' for sv-SE
export const localeMonthFormat = locale => localePattern(locale, { year: 'numeric', month: '2-digit' })

// an ISO date in a format; month names (MMM, MMMM) in the locale's language, inflected when the format has a day
export const formatDate = (iso, format, locale) => {
  const [year, month, day] = iso.split('-')
  const index = parseInt(month, 10) - 1
  const inDate = /d/.test(format)
  const values = {
    yyyy: year,
    yy: year.slice(2),
    MMMM: () => monthNames(locale, 'long', inDate)[index],
    MMM: () => monthNames(locale, 'short', inDate)[index],
    MM: month,
    M: String(parseInt(month, 10)),
    dd: day,
    d: String(parseInt(day, 10))
  }
  return format.replace(TOKENS, token => typeof values[token] === 'function' ? values[token]() : values[token])
}

const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// a typed text in the given format -> { year, month, day } (those the format has), or null when it doesn't match;
// lenient with single digits, the spacing around the separators, and month names (MMM and MMMM both take the long
// or short name, any case, with or without a dot)
const parseParts = (text, format, locale) => {
  const order = []
  let pattern = ''
  let last = 0
  // a separator matches with any spacing around it, a whitespace-only one as at least one space
  const separator = literal => literal.trim() ? `\\s*${escapeRegExp(literal.trim())}\\s*` : (literal ? '\\s+' : '')
  format.replace(TOKENS, (token, offset) => {
    pattern += separator(format.slice(last, offset))
    // 'yyyy' also takes a 2-digit year (26 = 2026)
    if (token.startsWith('MMM')) {
      pattern += '([\\p{L}\\p{M}]+\\.?)'
      order.push('N')
    } else {
      pattern += token === 'yyyy' ? '(\\d{4}|\\d{2})' : token === 'yy' ? '(\\d{2})' : '(\\d{1,2})'
      order.push(token.charAt(0))
    }
    last = offset + token.length
    return token
  })
  // a trailing literal (e.g. the final dot of '2026. 11. 22.') may be left out when typing
  pattern += format.slice(last).trim() ? `(?:${separator(format.slice(last))})?` : ''
  const match = new RegExp(`^\\s*${pattern}\\s*$`, 'u').exec(text)
  if (!match) {
    return null
  }
  const values = {}
  order.forEach((token, index) => {
    values[token] = token === 'N' ? monthFromName(match[index + 1], locale) : parseInt(match[index + 1], 10)
  })
  return {
    year: values.y < 100 ? 2000 + values.y : values.y,
    month: order.includes('N') ? values.N : values.M,
    day: values.d
  }
}

// a typed date in the given format -> ISO string, or null when it isn't a real date
export const parseDate = (text, format, locale) => {
  const parts = parseParts(text, format, locale)
  if (!parts) {
    return null
  }
  const { year, month, day } = parts
  if (!year || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
    return null
  }
  return `${year}-${pad(month)}-${pad(day)}`
}

// a typed month in the given format (without a day) -> 'YYYY-MM', or null
export const parseMonth = (text, format, locale) => {
  const parts = parseParts(text, format, locale)
  if (!parts || !parts.year || !(parts.month >= 1 && parts.month <= 12)) {
    return null
  }
  return `${String(parts.year).padStart(4, '0')}-${pad(parts.month)}`
}

// a typed year in the given format -> 'YYYY', or null
export const parseYear = (text, format, locale) => {
  const parts = parseParts(text, format, locale)
  return parts && parts.year ? String(parts.year).padStart(4, '0') : null
}

// whole days from a to b (negative when b is earlier); rounded, so a daylight saving change doesn't matter
export const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / 86400000)

// whether start..end (sorted) is a pickable range: its length in days (both ends included) within minRange/maxRange
// and, unless allowDisabled, no disabled date in between
export const isRangeAllowed = (start, end, { minRange, maxRange, allowDisabled, isDisabled }) => {
  const length = daysBetween(start, end) + 1
  if ((minRange && length < minRange) || (maxRange && length > maxRange)) {
    return false
  }
  if (allowDisabled || !isDisabled) {
    return true
  }
  // a while loop: the dates in between aren't an array
  let date = addDays(start, 1)
  while (date < end) {
    if (isDisabled(date)) {
      return false
    }
    date = addDays(date, 1)
  }
  return true
}
