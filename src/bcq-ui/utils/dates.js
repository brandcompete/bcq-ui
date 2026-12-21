// the date and time helpers of the pickers, exported for apps: the same parsing and formatting as <bc-date-picker>,
// <bc-time-picker> and <bc-date-time-picker>, so a value shown in a table matches the one in the field. Dates are
// ISO strings ('2026-12-18'), times 24-hour strings ('09:30'), both local, no timezone, no date library.
import {
  addDays as addDaysToIso,
  addMonths as addMonthsToIso,
  daysBetween as daysBetweenIso,
  formatDate as formatIsoDate,
  isoWeek as isoWeekOfDate,
  localeFormat as localeDateFormat,
  parseDate as parseTypedDate,
  toDate as isoToDate,
  toIso as dateToIso,
  ISO_DATE
} from '../components/calendar/dates.js'
import {
  formatTime as formatTimeWith,
  fromParts,
  localeTime,
  parseTime as parseTypedTime,
  toParts,
  TIME
} from '../components/time-picker/times.js'
import { formatRelative, toDateValue } from '../components/relative-time/relative.js'

const isIsoDate = value => typeof value === 'string' && ISO_DATE.test(value)

// the locale's numeric date pattern: 'dd.MM.yyyy' for de-DE, 'MM/dd/yyyy' for en-US; without a locale, the browser's
export function localeFormat (locale) {
  return localeDateFormat(locale)
}

// '2026-12-18' -> '18.12.2026' with 'dd.MM.yyyy' (tokens yyyy, yy, MMMM, MMM, MM, M, dd, d); without a format, the
// locale's numeric one; the locale also names the months (MMM, MMMM); null for anything but an ISO date
export function formatDate (iso, format, locale) {
  return isIsoDate(iso) ? formatIsoDate(iso, format || localeDateFormat(locale), locale) : null
}

// typed text in the format -> '2026-12-18', or null when it isn't a real date; lenient as the date picker's field
// (single digits, two-digit years, spaces around the separators)
export function parseDate (text, format, locale) {
  return typeof text === 'string' ? parseTypedDate(text, format || localeDateFormat(locale), locale) : null
}

// '2026-12-18' -> a Date at local midnight (new Date('2026-12-18') would be UTC midnight, the day before in America)
export function toDate (iso) {
  return isIsoDate(iso) ? isoToDate(iso) : null
}

// a Date -> its local date as '2026-12-18'
export function toIso (date) {
  return date instanceof Date && !isNaN(date) ? dateToIso(date) : null
}

export function addDays (iso, days) {
  return isIsoDate(iso) ? addDaysToIso(iso, days) : null
}

// keeps the day of the month where it can: '2026-01-31' + 1 month = '2026-02-28'
export function addMonths (iso, months) {
  return isIsoDate(iso) ? addMonthsToIso(iso, months) : null
}

// whole days from a to b, negative when b is earlier
export function daysBetween (a, b) {
  return isIsoDate(a) && isIsoDate(b) ? daysBetweenIso(a, b) : null
}

// the ISO 8601 week number of a date (ISO string or Date)
export function isoWeek (date) {
  const value = isIsoDate(date) ? isoToDate(date) : date
  return value instanceof Date && !isNaN(value) ? isoWeekOfDate(value) : null
}

// '21:30' -> '21:30', or '9:30 PM' where the locale has a 12-hour clock (its own AM/PM words and order);
// options: locale, hour12 (overrides the locale's clock), seconds (show them)
export function formatTime (time, options = {}) {
  if (typeof time !== 'string' || !TIME.test(time)) {
    return null
  }
  const info = localeTime(options.locale)
  return formatTimeWith(time, {
    ...info,
    hour12: options.hour12 !== undefined ? options.hour12 : info.hour12,
    seconds: !!options.seconds
  })
}

// "3 minutes ago", "yesterday", "in 2 weeks" (Intl.RelativeTimeFormat), as <bc-relative-time> shows it; the value a Date,
// a timestamp or a date string (an ISO date counts in days at least); options: locale, now (default: the current
// time), numeric ('auto'/'always'), formatStyle ('long'/'short'/'narrow'), minUnit, maxUnit, justNow (seconds shown as
// "now", default 45); null for an invalid value
export function formatRelativeTime (value, options = {}) {
  const date = toDateValue(value)
  const now = options.now !== undefined && options.now !== null ? toDateValue(options.now) : new Date()
  if (!date || !now) {
    return null
  }
  const units = ['second', 'minute', 'hour', 'day', 'week', 'month', 'year']
  const minUnit = options.minUnit || 'second'
  return formatRelative(date, now, {
    locale: options.locale,
    numeric: options.numeric || 'auto',
    formatStyle: options.formatStyle || 'long',
    minUnit: isIsoDate(value) && units.indexOf(minUnit) < units.indexOf('day') ? 'day' : minUnit,
    maxUnit: options.maxUnit || 'year',
    justNow: options.justNow !== undefined ? options.justNow : 45
  })
}

// typed text -> '21:30' ('21:30:15' with seconds), or null: '9', '930', '9:30', '9.30 pm', '21:30:15' and the
// locale's AM/PM words; options: locale, seconds (keep them in the result)
export function parseTime (text, options = {}) {
  const time = parseTypedTime(text, localeTime(options.locale))
  return time ? fromParts(toParts(time), !!options.seconds) : null
}
