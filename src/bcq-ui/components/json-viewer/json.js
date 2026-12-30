// the tree behind bc-json-viewer: the type of a value, its children, the visible rows and the search

const KIND_BRACKETS = { array: ['[', ']'], object: ['{', '}'] }

export function typeOf (value) {
  if (value === null) {
    return 'null'
  }
  if (Array.isArray(value)) {
    return 'array'
  }
  // Date and others with toJSON() are shown as they are written to JSON
  if (typeof value === 'object') {
    return typeof value.toJSON === 'function' ? typeOf(value.toJSON()) : 'object'
  }
  return typeof value
}

const plain = value => value !== null && typeof value === 'object' && typeof value.toJSON === 'function' ? value.toJSON() : value

export const bracketsOf = type => KIND_BRACKETS[type]

// what a value without children looks like: strings in quotes, the rest as in JSON
export function display (value) {
  const current = plain(value)
  return typeof current === 'string' ? JSON.stringify(current) : String(current)
}

// a value as JSON text, for copying: a string alone without its quotes; values JSON can't hold as text
export function toText (value) {
  if (typeof value === 'string') {
    return value
  }
  try {
    const text = JSON.stringify(value, null, 2)
    return text === undefined ? String(value) : text
  } catch (error) {
    // circular references, BigInt
    return String(value)
  }
}

// keys are part of the id of a row (a JSON pointer), so / and ~ are escaped
const pointer = (id, key) => `${id}/${String(key).replace(/~/g, '~0').replace(/\//g, '~1')}`

function childKeys (value, type, sortKeys) {
  if (type === 'array') {
    return value.map((item, index) => index)
  }
  const keys = Object.keys(value)
  return sortKeys ? keys.sort((a, b) => a.localeCompare(b, undefined, { numeric: true })) : keys
}

const isContainer = type => type === 'array' || type === 'object'

// the places the query occurs in: the containers to open (id -> how many of their children have to show) and the count
export function search (root, { query, sortKeys }) {
  const needle = query.trim().toLowerCase()
  const open = new Map()
  let count = 0
  if (!needle) {
    return { open, count }
  }
  const visit = (value, key, id, ancestors) => {
    const type = typeOf(value)
    const current = plain(value)
    let found = typeof key === 'string' && key.toLowerCase().includes(needle)
    if (found) {
      count++
    }
    if (!isContainer(type)) {
      if (display(current).toLowerCase().includes(needle)) {
        count++
        found = true
      }
      return found
    }
    if (ancestors.includes(current)) {
      return found
    }
    const path = [...ancestors, current]
    childKeys(current, type, sortKeys).forEach((childKey, index) => {
      if (visit(current[childKey], childKey, pointer(id, childKey), path)) {
        open.set(id, index + 1)
        found = true
      }
    })
    return found
  }
  visit(root, null, '', [])
  return { open, count }
}

// the visible rows, top to bottom. isOpen(id, level) and limitOf(id) come from the component's state
export function buildRows (root, { sortKeys, isOpen, limitOf }) {
  const rows = []
  const visit = (value, key, id, path, position, size, ancestors) => {
    const level = path.length + 1
    const type = typeOf(value)
    const current = plain(value)
    const node = { kind: 'node', id, key, path, level, position, size, type, value, isLast: position === size }
    if (!isContainer(type)) {
      rows.push({ ...node, text: display(current) })
      return
    }
    // an object inside itself: not JSON, but it must not hang the page
    if (ancestors.includes(current)) {
      rows.push({ ...node, type: 'circular' })
      return
    }
    const keys = childKeys(current, type, sortKeys)
    const open = keys.length > 0 && isOpen(id, level)
    rows.push({ ...node, count: keys.length, expandable: keys.length > 0, open })
    if (!open) {
      return
    }
    const limit = limitOf(id)
    const shown = keys.slice(0, limit)
    shown.forEach((childKey, index) => {
      visit(current[childKey], childKey, pointer(id, childKey), [...path, childKey], index + 1, keys.length, [...ancestors, current])
    })
    if (keys.length > shown.length) {
      // its id can't be the one of a child: those have a / after the parent's
      rows.push({ kind: 'more', id: `${id}#more`, parentId: id, level: level + 1, position: shown.length + 1, size: keys.length, remaining: keys.length - shown.length })
    }
    rows.push({ kind: 'close', id: `${id}#close`, level, type, isLast: node.isLast })
  }
  visit(root, null, '', [], 1, 1, [])
  return rows
}

// ['users', 0, 'first name'] -> 'users[0]["first name"]'
export function pathText (path) {
  return path.reduce((text, key) => {
    if (typeof key === 'number') {
      return `${text}[${key}]`
    }
    if (/^[A-Za-z_$][\w$]*$/.test(key)) {
      return text ? `${text}.${key}` : key
    }
    return `${text}[${JSON.stringify(key)}]`
  }, '')
}
