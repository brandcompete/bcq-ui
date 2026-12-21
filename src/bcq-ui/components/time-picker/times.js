// time helpers for bc-time-picker: times are 24-hour strings ('09:30' or '09:30:15'), no date, no timezone

export const TIME = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/

export const pad = value => String(value).padStart(2, '0')

// '09:30' / '09:30:15' -> { hours, minutes, seconds }
export const toParts = time => {
  const [hours, minutes, seconds = 0] = time.split(':').map(part => parseInt(part, 10))
  return { hours, minutes, seconds }
}

export const fromParts = ({ hours, minutes, seconds = 0 }, withSeconds) => {
  return `${pad(hours)}:${pad(minutes)}${withSeconds ? `:${pad(seconds)}` : ''}`
}

// the locale's clock: 12 or 24 hours, its AM/PM words and whether they come before the time (e.g. ko-KR, ja-JP)
export const localeTime = locale => {
  const format = new Intl.DateTimeFormat(locale || undefined, { hour: 'numeric', minute: '2-digit' })
  const hour12 = ['h11', 'h12'].includes(format.resolvedOptions().hourCycle)
  const periodFormat = new Intl.DateTimeFormat(locale || undefined, { hour: 'numeric', minute: '2-digit', hour12: true })
  const parts = periodFormat.formatToParts(new Date(2026, 0, 1, 9, 30))
  const period = date => (periodFormat.formatToParts(date).find(part => part.type === 'dayPeriod') || {}).value
  const periodIndex = parts.findIndex(part => part.type === 'dayPeriod')
  const hourIndex = parts.findIndex(part => part.type === 'hour')
  return {
    hour12,
    am: period(new Date(2026, 0, 1, 9, 30)) || 'AM',
    pm: period(new Date(2026, 0, 1, 21, 30)) || 'PM',
    periodFirst: periodIndex !== -1 && periodIndex < hourIndex,
    // a narrow no-break space in some locales: shown as a plain space
    periodSpace: periodIndex !== -1 && /\s/.test((parts[periodIndex + (periodIndex < hourIndex ? 1 : -1)] || {}).value || '')
  }
}

// '21:30' -> '21:30', or with hour12 '9:30 PM' (the locale's AM/PM words and order)
export const formatTime = (time, { hour12, seconds, am, pm, periodFirst, periodSpace }) => {
  const parts = toParts(time)
  const rest = `${pad(parts.minutes)}${seconds ? `:${pad(parts.seconds)}` : ''}`
  if (!hour12) {
    return `${pad(parts.hours)}:${rest}`
  }
  const clock = `${parts.hours % 12 || 12}:${rest}`
  const period = parts.hours < 12 ? am : pm
  const space = periodSpace ? ' ' : ''
  return periodFirst ? `${period}${space}${clock}` : `${clock}${space}${period}`
}

// typed text -> 'HH:mm:ss', or null: '9', '930', '0930', '9:30', '9.30', '21:30:15', '9:30 pm', '9pm', the
// locale's AM/PM words before or after the time
export const parseTime = (text, { am, pm } = {}) => {
  let rest = String(text || '').trim().toLowerCase()
  let period = null
  // longest first, so 'a.m.' wins over 'a'
  const markers = [
    [am, 'am'],
    [pm, 'pm'],
    ['a.m.', 'am'],
    ['p.m.', 'pm'],
    ['am', 'am'],
    ['pm', 'pm'],
    ['a', 'am'],
    ['p', 'pm']
  ]
    .filter(([marker]) => marker)
    .map(([marker, value]) => [marker.toLowerCase(), value])
    .sort((a, b) => b[0].length - a[0].length)
  const marker = markers.find(([word]) => rest.startsWith(word) || rest.endsWith(word))
  if (marker) {
    period = marker[1]
    rest = (rest.startsWith(marker[0]) ? rest.slice(marker[0].length) : rest.slice(0, -marker[0].length)).trim()
  }
  const separated = /^(\d{1,2})(?:\s*[:.h]\s*(\d{1,2}))?(?:\s*[:.]\s*(\d{1,2}))?$/.exec(rest)
  // digits only: 3-4 are H(H)MM, 5-6 are H(H)MMSS
  const compact = /^\d{3,6}$/.test(rest) && /^(\d{1,2})(\d{2})(\d{2})?$/.exec(rest.length % 2 ? `0${rest}` : rest)
  const match = separated || compact
  if (!match) {
    return null
  }
  let hours = parseInt(match[1], 10)
  const minutes = parseInt(match[2] || '0', 10)
  const seconds = parseInt(match[3] || '0', 10)
  if (minutes > 59 || seconds > 59) {
    return null
  }
  if (period) {
    if (hours < 1 || hours > 12) {
      return null
    }
    hours = hours % 12 + (period === 'pm' ? 12 : 0)
  } else if (hours > 23) {
    return null
  }
  return fromParts({ hours, minutes, seconds }, true)
}

// whether disabled-times disables a time ('HH:mm' or 'HH:mm:ss', the value's format): a function gets the time and
// returns true to disable it; an array holds times and [from, to] intervals (both ends included), entries without
// seconds meaning :00
export const isTimeDisabled = (time, disabledTimes) => {
  if (typeof disabledTimes === 'function') {
    return !!disabledTimes(time)
  }
  if (!Array.isArray(disabledTimes) || !disabledTimes.length || !TIME.test(time)) {
    return false
  }
  const full = fromParts(toParts(time), true)
  const toFull = entry => typeof entry === 'string' && TIME.test(entry) ? fromParts(toParts(entry), true) : null
  return disabledTimes.some(entry => {
    if (Array.isArray(entry)) {
      const from = toFull(entry[0])
      const to = toFull(entry[1])
      return !!from && !!to && full >= from && full <= to
    }
    return toFull(entry) === full
  })
}
