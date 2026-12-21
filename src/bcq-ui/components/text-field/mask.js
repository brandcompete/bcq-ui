// input mask helpers for bc-text-field and v-mask: plain functions, no component state
// pattern tokens: # digit, A letter, N letter or digit, * any character; \ makes the next character a literal;
// every other character is a literal, inserted by the mask (e.g. the dots of '##.##.####')

const TOKENS = {
  '#': char => /\d/.test(char),
  A: char => /\p{L}/u.test(char),
  N: char => /[\p{L}\d]/u.test(char),
  '*': () => true
}

// the pattern as one entry per character of the masked text: { test } for tokens, { literal } for fixed characters
const parseMask = (pattern = '') => {
  const parts = []
  const chars = Array.from(pattern)
  for (let index = 0; index < chars.length; index++) {
    const char = chars[index]
    if (char === '\\' && index < chars.length - 1) {
      index++
      parts.push({ literal: chars[index] })
    } else if (TOKENS[char]) {
      parts.push({ test: TOKENS[char] })
    } else {
      parts.push({ literal: char })
    }
  }
  return parts
}

// a character filling a token in the letter case of the mask ('upper', 'lower', else unchanged); one that would
// become more than one character (e.g. ß) stays as it is
const changeCase = (char, letterCase) => {
  if (letterCase !== 'upper' && letterCase !== 'lower') {
    return char
  }
  const changed = letterCase === 'upper' ? char.toLocaleUpperCase() : char.toLocaleLowerCase()
  return Array.from(changed).length === 1 ? changed : char
}

// the text formatted by the pattern: characters that don't fit a token are skipped, literals are inserted;
// stops at the end of the text, so no literal is added after the last typed character; letterCase ('upper' or
// 'lower') changes the case of the letters filling tokens (e.g. an IBAN's country code)
const applyMask = (text, pattern, letterCase) => {
  const chars = Array.from(text == null ? '' : String(text))
  let masked = ''
  let index = 0
  // the text carries the literals so far (e.g. a pasted '+49 170...'), rather than only what was typed
  let aligned = true
  parseMask(pattern).every(part => {
    if (index >= chars.length) {
      return false
    }
    if (part.literal !== undefined) {
      masked += part.literal
      // the literal typed or pasted along (e.g. a formatted value): consumed; a letter or digit only while the text
      // carries the literals, so a typed 4 isn't taken for the 4 of a '+49' prefix
      if (chars[index] === part.literal && (aligned || !/[\p{L}\d]/u.test(part.literal))) {
        index++
      } else {
        aligned = false
      }
      return true
    }
    while (index < chars.length && !part.test(chars[index])) {
      index++
    }
    if (index >= chars.length) {
      return false
    }
    masked += changeCase(chars[index], letterCase)
    index++
    return true
  })
  return masked
}

// the characters of a masked text that fill tokens, without the literals
const unmask = (masked, pattern) => {
  const parts = parseMask(pattern)
  return Array.from(masked == null ? '' : String(masked)).filter((char, index) => parts[index] && parts[index].test).join('')
}

const tokenCount = pattern => parseMask(pattern).filter(part => part.test).length

// every token of the pattern is filled
const isMaskComplete = (masked, pattern) => {
  const count = tokenCount(pattern)
  return count > 0 && unmask(masked, pattern).length === count
}

// the pattern with every token replaced by char, e.g. '__.__.____'
const maskPlaceholder = (pattern, char) => {
  return parseMask(pattern).map(part => part.test ? char : part.literal).join('')
}

// the caret position after rawCount filled tokens; skipLiterals moves it past the literals that follow
// (after typing, so the next character goes after an inserted separator)
const maskCaretPosition = (masked, pattern, rawCount, skipLiterals) => {
  const parts = parseMask(pattern)
  const length = Array.from(masked).length
  let position = 0
  let count = 0
  for (let index = 0; index < length && count < rawCount; index++) {
    if (parts[index] && parts[index].test) {
      count++
      position = index + 1
    }
  }
  if (skipLiterals || rawCount === 0) {
    while (position < length && parts[position] && parts[position].literal !== undefined) {
      position++
    }
  }
  return position
}

// a numeric keyboard on touch devices when every token is a digit
const isNumericMask = pattern => {
  const parts = parseMask(pattern)
  return parts.some(part => part.test) && parts.every(part => part.literal !== undefined || part.test === TOKENS['#'])
}

// an input event in a masked field: the formatted text and the caret position. text and caret are the input's
// value and selectionStart, inputType the event's, previous the text formatted before, getPattern(text) the pattern
// for a text (a function mask's answer). The caret goes after the same number of filled tokens (past inserted
// separators when typing); a backspace that only removed a separator removes the character before it; deleting
// drops trailing separators
const formatMaskInput = (text, caret, inputType, previous, getPattern, letterCase) => {
  let pattern = getPattern(text)
  let rawBefore = unmask(applyMask(text.slice(0, caret), pattern, letterCase), pattern).length
  let masked = applyMask(text, pattern, letterCase)
  if (inputType === 'deleteContentBackward' && masked === previous && rawBefore > 0) {
    const raw = unmask(masked, pattern)
    const shorter = raw.slice(0, rawBefore - 1) + raw.slice(rawBefore)
    pattern = getPattern(shorter)
    masked = applyMask(shorter, pattern, letterCase)
    rawBefore--
  }
  const typed = Boolean(inputType) && inputType.startsWith('insert')
  if (!typed) {
    masked = applyMask(unmask(masked, pattern), pattern, letterCase)
  }
  return {
    masked,
    pattern,
    position: maskCaretPosition(masked, pattern, rawBefore, typed)
  }
}

export {
  applyMask,
  formatMaskInput,
  isMaskComplete,
  isNumericMask,
  maskCaretPosition,
  maskPlaceholder,
  parseMask,
  tokenCount,
  unmask
}
