// relative times ("3 minutes ago", "yesterday", "in 2 weeks") with Intl.RelativeTimeFormat, no date library; shared by
// <bc-relative-time> and formatRelativeTime() (utils/dates.js)
import { ISO_DATE, toDate } from '../calendar/dates.js'

export const UNITS = ['second', 'minute', 'hour', 'day', 'week', 'month', 'year']

const DAY = 86400000

// a unit is used while its rounded value stays below its limit; days, weeks, months and years count calendar days
const LIMITS = {
  second: 45,
  minute: 45,
  hour: 22,
  day: 7,
  week: 4,
  month: 12
}

// how often a time shown in a unit may change its text (ms)
const REFRESH = {
  second: 1000,
  minute: 10000,
  hour: 60000
}
const SLOW_REFRESH = 600000

// a Date, a timestamp, an ISO date ('2026-12-20', a local date) or any string Date reads; null when invalid
export const toDateValue = value => {
  if (value === null || value === undefined || value === '') {
    return null
  }
  const date = value instanceof Date
    ? new Date(value.getTime())
    : typeof value === 'string' && ISO_DATE.test(value) ? toDate(value) : new Date(value)
  return isNaN(date.getTime()) ? null : date
}

export const isDateOnly = value => typeof value === 'string' && ISO_DATE.test(value)

// calendar days from now's date to the date's (local midnights; Math.round absorbs daylight saving hours)
const calendarDays = (date, now) => {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const end = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.round((end - start) / DAY)
}

const unitValue = (unit, date, now) => {
  const seconds = (date - now) / 1000
  switch (unit) {
    case 'second':
      return seconds
    case 'minute':
      return seconds / 60
    case 'hour':
      return seconds / 3600
    case 'day':
      return calendarDays(date, now)
    case 'week':
      return calendarDays(date, now) / 7
    case 'month':
      return calendarDays(date, now) / 30.4375
    default:
      return calendarDays(date, now) / 365.25
  }
}

// rounded away from the half on both sides of now; never -0 (Intl would say "0 days ago" instead of "today")
const round = value => (value < 0 ? -Math.round(-value) : Math.round(value)) || 0

// { value, unit } for the distance from now to the date, within min-unit and max-unit; justNow: seconds shown as
// "now" (value 0, unit 'second')
export function selectUnit (date, now, { minUnit = 'second', maxUnit = 'year', justNow = 0 } = {}) {
  const first = Math.max(0, UNITS.indexOf(minUnit))
  const last = Math.max(first, UNITS.indexOf(maxUnit) === -1 ? UNITS.length - 1 : UNITS.indexOf(maxUnit))
  const units = UNITS.slice(first, last + 1)
  const unit = units.find((candidate, index) => index === units.length - 1 ||
    Math.abs(round(unitValue(candidate, date, now))) < LIMITS[candidate]) || units[units.length - 1]
  if (unit === 'second' && Math.abs(date - now) < justNow * 1000) {
    return { value: 0, unit, justNow: true }
  }
  return { value: round(unitValue(unit, date, now)), unit, justNow: false }
}

// the text: "3 minutes ago"; formatStyle long/short/narrow, numeric auto ("yesterday") or always ("1 day ago")
export function formatRelative (date, now, { locale, numeric = 'auto', formatStyle = 'long', ...units } = {}) {
  const { value, unit, justNow } = selectUnit(date, now, units)
  // "now" needs numeric auto, also when numbers are wanted elsewhere
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: justNow ? 'auto' : numeric, style: formatStyle })
  return formatter.format(value, unit)
}

export const refreshDelay = unit => REFRESH[unit] || SLOW_REFRESH

// one timer for every relative time on the page: each subscriber is { due, update }, called once due
const subscribers = new Set()
let timer = null

const tick = () => {
  const now = Date.now()
  subscribers.forEach(subscriber => {
    if (now >= subscriber.due) {
      subscriber.update()
    }
  })
}

// a tab shown again catches up at once (hidden tabs run timers rarely)
const onVisibilityChange = () => {
  if (!document.hidden) {
    subscribers.forEach(subscriber => subscriber.update())
  }
}

export function subscribe (subscriber) {
  subscribers.add(subscriber)
  if (!timer) {
    timer = setInterval(tick, 1000)
    document.addEventListener('visibilitychange', onVisibilityChange)
  }
}

export function unsubscribe (subscriber) {
  subscribers.delete(subscriber)
  if (!subscribers.size && timer) {
    clearInterval(timer)
    timer = null
    document.removeEventListener('visibilitychange', onVisibilityChange)
  }
}
