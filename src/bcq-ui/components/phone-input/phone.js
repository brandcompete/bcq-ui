// phone numbers as { country, national, pending }: country an ISO code, national the digits after the dial code
// (without the trunk prefix, the 0 of 0151...), pending a text that isn't a number yet ('+4', or a lone '0')

// E.164 allows 15 digits with the dial code; some national numbers are listed longer, none than this
const MAX_DIGITS = 15

const digitsOf = text => String(text).replace(/\D/g, '')

const startsLike = (digits, pattern) => new RegExp(`^(?:${pattern})`).test(digits)

// '3 3,4 4' -> [[3, 3], [3, 4], [4, 4]]
const parseGroups = text => text.split(' ').map(size => size.split(',').map(Number)).map(([from, to = from]) => [from, to])

const sum = (sizes, index) => sizes.reduce((total, size) => total + size[index], 0)

// the functions for the given numbering data (see data/phone-countries.js); of a country only the dialCode is required
export const createNumbering = (data = {}) => {
  const isCountry = code => Object.prototype.hasOwnProperty.call(data, code) && Boolean(data[code] && data[code].dialCode)
  const codes = Object.keys(data).filter(isCountry)
  const dialCode = code => String(data[code].dialCode)
  const trunkOf = code => data[code].trunkPrefix || ''

  // the main country of a dial code
  const mainOf = dial => codes.find(code => dialCode(code) === dial && data[code].main) || codes.find(code => dialCode(code) === dial)

  // whether a country has numbers of this length
  const isPossible = (code, national) => {
    return (data[code].lengths || `4-${MAX_DIGITS}`).split(',').some(range => {
      const [from, to = from] = range.split('-').map(Number)
      return national.length >= from && national.length <= to
    })
  }

  const groupsOf = code => data[code].groups || data[mainOf(dialCode(code))].groups || []

  const hasGroups = (code, digits) => groupsOf(code).some(([, start]) => !start || startsLike(digits, start))

  // numbers of these countries can start with the digits of the trunk prefix (8 in Russia and its neighbors, 0 in Rwanda)
  const isAmbiguous = code => trunkOf(code).startsWith('8') || code === 'RW'

  // without the trunk prefix, as numbers are written after a dial code. An ambiguous one only goes when the number is
  // right without it, but not with it
  const withoutTrunk = (code, digits) => {
    const trunk = trunkOf(code)
    if (!trunk || !digits.startsWith(trunk)) {
      return digits
    }
    const rest = digits.slice(trunk.length)
    if (!isAmbiguous(code)) {
      return rest
    }
    const isRight = number => isPossible(code, number) && hasGroups(code, number)
    return isRight(rest) && !isRight(digits) ? rest : digits
  }

  // the country a number belongs to among those sharing its dial code. An unfinished number, or one that fits nowhere
  // else, stays with the current country
  const findCountry = (dial, national, current, allowed) => {
    const sharing = allowed.filter(code => dialCode(code) === dial)
    const own = sharing.find(code => data[code].start && startsLike(national, data[code].start))
    if (own) {
      return own
    }
    const main = mainOf(dial)
    if (sharing.includes(current) && (!sharing.includes(main) || !isPossible(main, national))) {
      return current
    }
    return sharing.includes(main) ? main : sharing[0]
  }

  // a typed, pasted or given text: with a dial code ('+49 151...', '0049 151...') the country follows it, else the
  // digits are a number of the current country
  const readNumber = (text, current, allowed) => {
    const source = String(text === undefined || text === null ? '' : text)
    let digits = digitsOf(source)
    if (/^\D*\+/.test(source) || digits.startsWith('00')) {
      digits = source.includes('+') ? digits : digits.slice(2)
      // no dial code is the start of another one
      const dial = [1, 2, 3].map(length => digits.slice(0, length)).find(start => allowed.some(code => dialCode(code) === start))
      if (!dial) {
        return { country: current, national: '', pending: `+${digits.slice(0, MAX_DIGITS)}` }
      }
      const rest = digits.slice(dial.length)
      const country = findCountry(dial, rest, current, allowed)
      return { country, national: withoutTrunk(country, rest).slice(0, MAX_DIGITS), pending: '' }
    }
    if (!current) {
      return { country: current, national: '', pending: digits.slice(0, MAX_DIGITS) }
    }
    const trunk = trunkOf(current)
    // only (a part of) the trunk prefix so far: shown, not a number yet
    if (digits && trunk && !isAmbiguous(current) && trunk.startsWith(digits)) {
      return { country: current, national: '', pending: digits }
    }
    const national = withoutTrunk(current, digits).slice(0, MAX_DIGITS)
    return { country: national ? findCountry(dialCode(current), national, current, allowed) : current, national, pending: '' }
  }

  // the mask of a number (# per digit, for the text field), grouped as its country writes it; while typing, the first
  // groups the number can still grow into
  const numberMask = (code, national) => {
    const length = national.length
    const fitting = groupsOf(code)
      .filter(([, start]) => !start || startsLike(national, start))
      .map(([text]) => parseGroups(text))
      .filter(sizes => sum(sizes, 1) >= length)
    const sizes = fitting.find(sizes => sum(sizes, 0) <= length) || fitting[0]
    const rest = '#'.repeat(MAX_DIGITS)
    if (!sizes || !length) {
      return rest
    }
    // the first groups take the digits that are more than the smallest sizes
    let extra = Math.max(0, length - sum(sizes, 0))
    const groups = sizes.map(([from, to]) => {
      const more = Math.min(extra, to - from)
      extra -= more
      return '#'.repeat(from + more)
    })
    return groups.join(' ') + rest
  }

  const formatNational = (code, national) => {
    const digits = Array.from(national)
    let text = ''
    Array.from(numberMask(code, national)).every(char => {
      if (digits.length) {
        text += char === '#' ? digits.shift() : char
      }
      return digits.length > 0
    })
    return text
  }

  return {
    countryCodes: () => codes,
    dialCode,
    exampleNumber: code => data[code].example || '',
    formatNational,
    isCountry,
    isPossible,
    numberMask,
    readNumber,
    toE164: (code, national) => code && national ? `+${dialCode(code)}${national}` : ''
  }
}
