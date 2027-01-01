// the calculations of bc-weekly-hours: { monday: [{ from: '09:00', to: '17:00' }], ... }, times without a date or zone

import { TIME, fromParts, toParts } from '../time-picker/times.js'

export const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
export const DAY = 24 * 60
const WEEK = 7 * DAY

const toMinutes = time => {
  const { hours, minutes } = toParts(time)
  return hours * 60 + minutes
}

const toTime = minutes => fromParts({ hours: Math.floor(minutes / 60) % 24, minutes: minutes % 60 })

const toSlotTime = time => typeof time === 'string' && TIME.test(time) ? time.slice(0, 5) : null

// every day with its times; what isn't a time becomes null
export const normalizeHours = value => {
  return Object.fromEntries(DAYS.map(day => {
    const slots = value && Array.isArray(value[day]) ? value[day] : []
    return [day, slots.map(slot => ({ from: toSlotTime(slot && slot.from), to: toSlotTime(slot && slot.to) }))]
  }))
}

// minutes from the day's midnight on; '00:00' as the end is the end of the day, an end before the start the next day
export const toInterval = ({ from, to }) => {
  const start = toMinutes(from)
  const end = toMinutes(to)
  return [start, end === 0 ? DAY : (end <= start ? end + DAY : end)]
}

const isComplete = ({ from, to }) => Boolean(from && to)

export const isAllDay = slot => isComplete(slot) && slot.from === '00:00' && slot.to === '00:00'

// what is wrong with a day: { type, slots: [indexes] }, or null
export const dayProblem = (hours, day, overnight) => {
  const slots = hours[day]
  const indexes = test => slots.map((slot, index) => test(slot, index) ? index : -1).filter(index => index !== -1)
  const incomplete = indexes(slot => !isComplete(slot))
  if (incomplete.length) {
    return { type: 'incomplete', slots: incomplete }
  }
  const intervals = slots.map(toInterval)
  const reversed = indexes((slot, index) => slot.from === slot.to ? !isAllDay(slot) : !overnight && intervals[index][1] > DAY)
  if (reversed.length) {
    return { type: 'order', slots: reversed }
  }
  // the night before can reach into this day
  const previous = hours[DAYS[(DAYS.indexOf(day) + 6) % 7]].filter(isComplete).map(toInterval).map(([start, end]) => [start - DAY, end - DAY])
  const overlapping = indexes((slot, index) => [...previous, ...intervals].some(([start, end], other) => {
    return other !== index + previous.length && start < intervals[index][1] && end > intervals[index][0]
  }))
  return overlapping.length ? { type: 'overlap', slots: overlapping } : null
}

// a further slot after the last one: an hour later, four hours long or until midnight; null without room
export const nextSlot = slots => {
  const ends = slots.filter(isComplete).map(slot => toInterval(slot)[1])
  const start = (ends.length ? Math.max(...ends) : 8 * 60) + 60
  return start < DAY ? { from: toTime(start), to: toTime(Math.min(start + 4 * 60, DAY)) } : null
}

// the weekday (0: monday) and minutes of a date, in an IANA time zone or the visitor's own
export const weekTime = (date, timeZone) => {
  const parts = new Intl.DateTimeFormat('en-US', { weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23', timeZone }).formatToParts(date)
  const part = type => parts.find(other => other.type === type).value
  return { day: DAYS.indexOf(part('weekday').toLowerCase()), minutes: parseInt(part('hour'), 10) * 60 + parseInt(part('minute'), 10) }
}

// open or closed at that time, and the next change: { open, always, day, time, soon }; soon: no weekday needed to
// understand the time. Without a change (always open, never open) day and time are null
export const openState = (hours, { day, minutes }) => {
  const now = day * DAY + minutes
  const merged = []
  // last week's sunday night and next week's monday too
  const weeks = [-WEEK, 0, WEEK]
  weeks.forEach(week => {
    DAYS.forEach((name, index) => {
      hours[name].filter(isComplete).map(toInterval).sort((a, b) => a[0] - b[0]).forEach(([start, end]) => {
        const offset = week + index * DAY
        const last = merged[merged.length - 1]
        if (last && offset + start <= last[1]) {
          last[1] = Math.max(last[1], offset + end)
        } else {
          merged.push([offset + start, offset + end])
        }
      })
    })
  })
  const change = (at, soon) => ({ day: DAYS[Math.floor((at + WEEK) / DAY) % 7], time: toTime((at + WEEK) % DAY), soon })
  const current = merged.find(([start, end]) => start <= now && end > now)
  if (current) {
    return current[1] - current[0] > WEEK
      ? { open: true, always: true, day: null, time: null, soon: false }
      : { open: true, always: false, ...change(current[1], current[1] - now < DAY) }
  }
  const next = merged.find(([start]) => start > now)
  return next
    ? { open: false, always: false, ...change(next[0], next[0] < (day + 1) * DAY) }
    : { open: false, always: false, day: null, time: null, soon: false }
}

// days in a row with the same times: [{ days: [...], slots }]
export const groupDays = (hours, days) => {
  const key = day => JSON.stringify(hours[day])
  return days.reduce((groups, day) => {
    const last = groups[groups.length - 1]
    if (last && key(last.days[0]) === key(day)) {
      last.days.push(day)
    } else {
      groups.push({ days: [day], slots: hours[day] })
    }
    return groups
  }, [])
}
