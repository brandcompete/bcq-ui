// what stays readable of a hidden value

export const isPresent = value => value !== undefined && value !== null && value !== ''

// { start, end }: the first and last characters to leave visible; none when they would be more than half of the value
// (the last 4 digits of a 4-digit PIN), which would give it away
export const maskValue = (value, visibleStart, visibleEnd) => {
  const characters = Array.from(isPresent(value) ? String(value) : '')
  const start = Math.max(0, Math.floor(visibleStart) || 0)
  const end = Math.max(0, Math.floor(visibleEnd) || 0)
  if (start + end > characters.length / 2) {
    return { start: '', end: '' }
  }
  return { start: characters.slice(0, start).join(''), end: end ? characters.slice(-end).join('') : '' }
}
