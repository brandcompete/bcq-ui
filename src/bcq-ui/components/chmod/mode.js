// file modes as numbers (0 to 0o7777), read from and written as the texts chmod and ls use

// the bits in the order of the symbolic text; the special ones take the place of an execute letter
const LETTERS = 'rwxrwxrwx'
const SPECIAL = [
  { bit: 0o4000, place: 2, letter: 's' },
  { bit: 0o2000, place: 5, letter: 's' },
  { bit: 0o1000, place: 8, letter: 't' }
]

// '755', '0755', '0o755', 755 (the digits as written), 'rwxr-xr-x' or '-rwxr-xr-x' (as ls shows it); null for others
export const parseMode = value => {
  const text = String(value === undefined || value === null ? '' : value).trim()
  const octal = text.match(/^(?:0o)?([0-7]{3,4})$/i)
  if (octal) {
    return parseInt(octal[1], 8)
  }
  const symbolic = text.match(/^[-dlbcps]?([r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-])[@+.]?$/)
  if (!symbolic) {
    return null
  }
  return Array.from(symbolic[1]).reduce((mode, letter, place) => {
    const special = SPECIAL.find(item => item.place === place)
    // small letters: execute as well, capital ones: only the special bit
    const allowed = letter !== '-' && letter !== 'S' && letter !== 'T'
    return mode | (allowed ? 1 << (8 - place) : 0) | (special && /[st]/i.test(letter) ? special.bit : 0)
  }, 0)
}

// three digits, four with a special bit
export const toOctal = mode => mode.toString(8).padStart(3, '0')

export const toSymbolic = mode => {
  const letters = Array.from(LETTERS).map((letter, place) => mode & (1 << (8 - place)) ? letter : '-')
  SPECIAL.filter(({ bit }) => mode & bit).forEach(({ place, letter }) => {
    letters[place] = letters[place] === 'x' ? letter : letter.toUpperCase()
  })
  return letters.join('')
}

// a file name as one argument of a shell command
export const shellArgument = name => {
  const path = name.startsWith('-') ? `./${name}` : name
  return /^[\w@%+=:,./-]+$/.test(path) ? path : `'${path.replace(/'/g, "'\\''")}'`
}
