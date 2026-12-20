// search helpers for bc-command-palette: case- and accent-insensitive matching with highlighted label characters

const WORD_CHAR = /[\p{L}\p{N}]/u

// lowercase without accents, plus where each folded UTF-16 unit came from (indexes into Array.from(text), so emoji count once)
export const fold = text => {
  const chars = Array.from(String(text === undefined || text === null ? '' : text))
  let folded = ''
  const map = []
  chars.forEach((char, index) => {
    const plain = char.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    folded += plain
    plain.split('').forEach(() => map.push(index))
  })
  return {
    chars,
    text: folded,
    map
  }
}

// the query's words, folded; every word must match
export const toTerms = query => fold(query).text.split(/\s+/).filter(term => term)

const isWordStart = (text, index) => index === 0 || !WORD_CHAR.test(text[index - 1])

// the best occurrence of term in text: the start, else a word start, else the first one
const findTerm = (text, term) => {
  let index = text.indexOf(term)
  const first = index
  while (index > -1) {
    if (isWordStart(text, index)) {
      return {
        index,
        score: index === 0 ? 100 : 80
      }
    }
    index = text.indexOf(term, index + 1)
  }
  return first > -1 ? { index: first, score: 60 } : null
}

// the term's characters in order (e.g. 'dtp' in 'date picker'): their positions, or null
const findSubsequence = (text, term) => {
  const positions = []
  let from = 0
  const found = term.split('').every(char => {
    const index = text.indexOf(char, from)
    if (index === -1) {
      return false
    }
    positions.push(index)
    from = index + 1
    return true
  })
  return found ? positions : null
}

// an item against the terms: { score, marks } (marks: indexes of the label's characters to highlight), or null
export const matchItem = (item, terms, fuzzy) => {
  const label = fold(item.label)
  const keywords = Array.isArray(item.keywords) ? item.keywords.join(' ') : item.keywords
  const other = fold([keywords, item.group, item.description].filter(text => text).join(' ')).text
  const marks = new Set()
  let score = 0
  const matched = terms.every(term => {
    const found = findTerm(label.text, term)
    if (found) {
      score += found.score
      Array.from({ length: term.length }, (value, offset) => found.index + offset).forEach(index => marks.add(label.map[index]))
      return true
    }
    if (other.includes(term)) {
      score += 30
      return true
    }
    const positions = fuzzy ? findSubsequence(label.text, term) : null
    if (positions) {
      // closer together scores higher
      const spread = positions[positions.length - 1] - positions[0] - positions.length + 1
      score += Math.max(1, 20 - spread)
      positions.forEach(index => marks.add(label.map[index]))
      return true
    }
    return false
  })
  return matched ? { score, marks } : null
}

// the label split into highlighted and plain parts
export const toSegments = (label, marks) => {
  const segments = []
  fold(label).chars.forEach((char, index) => {
    const match = marks.has(index)
    const last = segments[segments.length - 1]
    if (last && last.match === match) {
      last.text += char
    } else {
      segments.push({ text: char, match })
    }
  })
  return segments
}

const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || '')

// whether shortcuts are shown and named the macOS way (⌘ for mod)
export const isMacPlatform = () => IS_MAC

const MODIFIERS = ['mod', 'ctrl', 'meta', 'alt', 'shift']

// 'mod+shift+p' -> { key: 'p', ctrl, meta, alt, shift }; mod is ⌘ on macOS and Ctrl elsewhere
export const parseShortcut = shortcut => {
  const parts = String(shortcut).toLowerCase().split('+').map(part => part.trim()).filter(part => part)
  const has = name => parts.includes(name)
  return {
    key: parts.filter(part => !MODIFIERS.includes(part)).pop() || '',
    ctrl: has('ctrl') || (has('mod') && !IS_MAC),
    meta: has('meta') || (has('mod') && IS_MAC),
    alt: has('alt'),
    shift: has('shift')
  }
}

// a keydown event against a parsed shortcut: the modifiers exactly, the key by name or by physical key (Alt changes the name on macOS)
export const matchesShortcut = ($event, parsed) => {
  if (!parsed.key || !$event.key) {
    return false
  }
  const key = $event.key.toLowerCase()
  const code = ($event.code || '').toLowerCase()
  const keyMatches = key === parsed.key || code === `key${parsed.key}` || code === `digit${parsed.key}`
  return keyMatches &&
    $event.ctrlKey === parsed.ctrl &&
    $event.metaKey === parsed.meta &&
    $event.altKey === parsed.alt &&
    $event.shiftKey === parsed.shift
}

const KEY_NAMES = {
  enter: '↵',
  escape: 'Esc',
  esc: 'Esc',
  arrowup: '↑',
  arrowdown: '↓',
  arrowleft: '←',
  arrowright: '→',
  backspace: '⌫',
  delete: 'Del',
  tab: 'Tab',
  space: 'Space'
}

const MODIFIER_NAMES = IS_MAC
  ? { mod: '⌘', meta: '⌘', ctrl: '⌃', alt: '⌥', shift: '⇧' }
  : { mod: 'Ctrl', meta: 'Win', ctrl: 'Ctrl', alt: 'Alt', shift: 'Shift' }

// 'mod+shift+p' -> ['⌘', '⇧', 'P'] on macOS, ['Ctrl', 'Shift', 'P'] elsewhere
export const shortcutKeys = shortcut => {
  if (!shortcut) {
    return []
  }
  return String(shortcut).split('+').map(part => part.trim()).filter(part => part).map(part => {
    const name = part.toLowerCase()
    if (MODIFIER_NAMES[name]) {
      return MODIFIER_NAMES[name]
    }
    if (KEY_NAMES[name]) {
      return KEY_NAMES[name]
    }
    return part.length === 1 ? part.toUpperCase() : part.charAt(0).toUpperCase() + part.slice(1)
  })
}
