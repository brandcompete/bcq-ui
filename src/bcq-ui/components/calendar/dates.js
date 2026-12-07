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

// format tokens, longest first so 'yyyy' wins over 'yy' and 'dd' over 'd'
const TOKENS = /yyyy|yy|MM|M|dd|d/g

// the locale's numeric date pattern, e.g. 'dd.MM.yyyy' for de-DE, 'MM/dd/yyyy' for en-US, 'dd/MM/yyyy' for en-GB
export const localeFormat = locale => {
  const parts = new Intl.DateTimeFormat(locale || undefined, { year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(new Date(2026, 10, 22))
  const tokens = {
    year: 'yyyy',
    month: 'MM',
    day: 'dd'
  }
  // literals are kept, without the invisible direction marks some locales add
  return parts.map(part => tokens[part.type] || part.value.replace(/[‎‏]/g, '')).join('')
}

export const formatDate = (iso, format) => {
  const [year, month, day] = iso.split('-')
  const values = {
    yyyy: year,
    yy: year.slice(2),
    MM: month,
    M: String(parseInt(month, 10)),
    dd: day,
    d: String(parseInt(day, 10))
  }
  return format.replace(TOKENS, token => values[token])
}

const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// a typed date in the given format -> ISO string, or null when it isn't a real date; lenient with single digits
// and the spacing around the separators
export const parseDate = (text, format) => {
  const order = []
  let pattern = ''
  let last = 0
  // a separator matches with any spacing around it, a whitespace-only one as at least one space
  const separator = literal => literal.trim() ? `\\s*${escapeRegExp(literal.trim())}\\s*` : (literal ? '\\s+' : '')
  format.replace(TOKENS, (token, offset) => {
    pattern += separator(format.slice(last, offset))
    // 'yyyy' also takes a 2-digit year (26 = 2026)
    pattern += token === 'yyyy' ? '(\\d{4}|\\d{2})' : token === 'yy' ? '(\\d{2})' : '(\\d{1,2})'
    order.push(token.charAt(0))
    last = offset + token.length
    return token
  })
  // a trailing literal (e.g. the final dot of '2026. 11. 22.') may be left out when typing
  pattern += format.slice(last).trim() ? `(?:${separator(format.slice(last))})?` : ''
  const match = new RegExp(`^\\s*${pattern}\\s*$`).exec(text)
  if (!match) {
    return null
  }
  const values = {}
  order.forEach((token, index) => {
    values[token] = parseInt(match[index + 1], 10)
  })
  const year = values.y < 100 ? 2000 + values.y : values.y
  const month = values.M
  const day = values.d
  if (!year || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
    return null
  }
  return `${year}-${pad(month)}-${pad(day)}`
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
