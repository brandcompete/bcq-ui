// a password strength estimate from 0 (very weak) to 4 (strong), with fractions between the levels (so a meter moves
// with every character; the level is the whole part), without dependencies: the bits of an effective
// length over the character pool, where repeated and sequential characters count little, short passwords are capped
// and common passwords (also with l33t letters and trailing digits or symbols) score 0. A heuristic: the strength
// prop of <bc-text-field> takes a real estimator (e.g. zxcvbn) instead

// lowercase, compared after undoing l33t letters and dropping trailing digits and symbols
const COMMON_PASSWORDS = [
  'abc',
  'admin',
  'baseball',
  'dragon',
  'football',
  'hello',
  'iloveyou',
  'letmein',
  'login',
  'master',
  'monkey',
  'passw',
  'password',
  'passwort',
  'princess',
  'qwerty',
  'qwertz',
  'shadow',
  'starwars',
  'sunshine',
  'superman',
  'trustno',
  'welcome'
]

const LEET = {
  0: 'o',
  1: 'i',
  3: 'e',
  4: 'a',
  5: 's',
  7: 't',
  '@': 'a',
  $: 's',
  '!': 'i'
}

// the bits needed for scores 1 to 4
const THRESHOLDS = [
  25,
  40,
  55,
  70
]

// shorter passwords stay below level 2
const MIN_LENGTH = 8
const SHORT_MAX = 1.99

// a repeated or sequential character (aaa, abc, 321) counts this much of a character
const RUN_WEIGHT = 0.3

function poolSize (text) {
  const pools = [
    [/[a-z]/, 26],
    [/[A-Z]/, 26],
    [/[0-9]/, 10],
    [/[ -/:-@[-`{-~]/, 33],
    [/[^\x20-\x7e]/, 100]
  ]
  return pools.reduce((size, [pattern, count]) => size + (pattern.test(text) ? count : 0), 0)
}

function isCommon (text) {
  const word = text.toLowerCase()
    .replace(/[\d\W_]+$/, '')
    .split('')
    .map(character => LEET[character] || character)
    .join('')
  // short runs of only digits and symbols (123456, 111111): nothing left
  return (word.length === 0 && text.length < 12) || COMMON_PASSWORDS.some(common => word === common || (word.startsWith(common) && word.length - common.length <= 2))
}

function effectiveLength (text) {
  const characters = Array.from(text)
  return characters.reduce((length, character, index) => {
    if (index === 0) {
      return 1
    }
    const step = character.toLowerCase().codePointAt(0) - characters[index - 1].toLowerCase().codePointAt(0)
    return length + (Math.abs(step) <= 1 ? RUN_WEIGHT : 1)
  }, 0)
}

// null for an empty text
export function passwordStrength (text) {
  const value = text == null ? '' : String(text)
  if (value === '') {
    return null
  }
  if (isCommon(value)) {
    return 0
  }
  const bits = effectiveLength(value) * Math.log2(Math.max(poolSize(value), 1))
  const level = THRESHOLDS.filter(threshold => bits >= threshold).length
  // the share of the way to the next threshold
  const from = level === 0 ? 0 : THRESHOLDS[level - 1]
  const to = THRESHOLDS[level]
  const score = to === undefined ? level : level + (bits - from) / (to - from)
  return Array.from(value).length < MIN_LENGTH ? Math.min(score, SHORT_MAX) : score
}
