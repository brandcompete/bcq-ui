// the comparison behind bc-diff-viewer: lines first, then the words inside changed lines

// differences after which the search stops: its time and memory grow with their square, and two texts this different
// are not worth lining up
const MAX_DISTANCE = 1500

// Myers' algorithm: the shortest list of { type: 'same' | 'removed' | 'added', a, b } turning a into b (a and b are the
// positions in each list); equal(x, y) compares two entries
export function diffLists (a, b, equal = (x, y) => x === y) {
  let start = 0
  while (start < a.length && start < b.length && equal(a[start], b[start])) {
    start++
  }
  let endA = a.length
  let endB = b.length
  while (endA > start && endB > start && equal(a[endA - 1], b[endB - 1])) {
    endA--
    endB--
  }
  const before = Array.from({ length: start }, (item, i) => ({ type: 'same', a: i, b: i }))
  const after = Array.from({ length: a.length - endA }, (item, i) => ({ type: 'same', a: endA + i, b: endB + i }))
  return [...before, ...diffMiddle(a, b, start, endA, endB, equal), ...after]
}

function diffMiddle (a, b, start, endA, endB, equal) {
  const n = endA - start
  const m = endB - start
  const everything = () => [
    ...Array.from({ length: n }, (item, i) => ({ type: 'removed', a: start + i })),
    ...Array.from({ length: m }, (item, i) => ({ type: 'added', b: start + i }))
  ]
  if (!n || !m) {
    return everything()
  }
  const max = Math.min(n + m, MAX_DISTANCE)
  // furthest[k + max + 1]: how far into a the best path on diagonal k (x - y) got
  const furthest = new Int32Array(2 * max + 3)
  const trace = []
  for (let d = 0; d <= max; d++) {
    // only the diagonals this step can reach are kept for walking back
    trace.push(furthest.slice(max - d, max + d + 3))
    for (let k = -d; k <= d; k += 2) {
      const i = k + max + 1
      const down = k === -d || (k !== d && furthest[i - 1] < furthest[i + 1])
      let x = down ? furthest[i + 1] : furthest[i - 1] + 1
      let y = x - k
      while (x < n && y < m && equal(a[start + x], b[start + y])) {
        x++
        y++
      }
      furthest[i] = x
      if (x >= n && y >= m) {
        return walkBack(trace, n, m, start)
      }
    }
  }
  return everything()
}

function walkBack (trace, n, m, start) {
  const ops = []
  let x = n
  let y = m
  for (let d = trace.length - 1; d >= 0; d--) {
    const at = k => trace[d][k + d + 1]
    const k = x - y
    const down = k === -d || (k !== d && at(k - 1) < at(k + 1))
    const fromK = down ? k + 1 : k - 1
    const fromX = d === 0 ? 0 : at(fromK)
    const fromY = d === 0 ? 0 : fromX - fromK
    while (x > fromX && y > fromY) {
      x--
      y--
      ops.push({ type: 'same', a: start + x, b: start + y })
    }
    if (d > 0) {
      ops.push(down ? { type: 'added', b: start + fromY } : { type: 'removed', a: start + fromX })
    }
    x = fromX
    y = fromY
  }
  return ops.reverse()
}

// objects with their keys in one order, so only real changes show
function sorted (value) {
  if (Array.isArray(value)) {
    return value.map(sorted)
  }
  if (value === null || typeof value !== 'object' || typeof value.toJSON === 'function') {
    return value
  }
  return Object.keys(value).sort().reduce((result, key) => {
    result[key] = sorted(value[key])
    return result
  }, {})
}

// anything but a string is compared as formatted JSON
export function toLines (value, sortKeys) {
  if (value === undefined || value === null || value === '') {
    return []
  }
  const text = typeof value === 'string' ? value : JSON.stringify(sortKeys ? sorted(value) : value, null, 2)
  const lines = text.split(/\r\n|\r|\n/)
  // the line break ending the last line doesn't start another one
  return lines.length > 1 && lines[lines.length - 1] === '' ? lines.slice(0, -1) : lines
}

const words = line => line.match(/\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu) || []

// two versions of a line -> their parts [{ text, changed }]; null when they share too little for marks to help
export function diffWords (before, after) {
  const a = words(before)
  const b = words(after)
  const ops = diffLists(a, b)
  const shared = ops.filter(op => op.type === 'same').reduce((sum, op) => sum + a[op.a].trim().length, 0)
  const longest = Math.max(before.replace(/\s/g, '').length, after.replace(/\s/g, '').length)
  if (shared < longest * 0.3) {
    return null
  }
  const side = (type, tokens, key) => {
    const parts = []
    ops.filter(op => op.type === 'same' || op.type === type).forEach(op => {
      const changed = op.type !== 'same'
      const last = parts[parts.length - 1]
      if (last && last.changed === changed) {
        last.text += tokens[op[key]]
      } else {
        parts.push({ text: tokens[op[key]], changed })
      }
    })
    return parts
  }
  return { before: side('removed', a, 'a'), after: side('added', b, 'b') }
}

const whole = text => [{ text, changed: false }]

// the comparison in blocks: { type: 'same', lines: [{ before, after }] } and { type: 'change', removed, added }, every
// line being { number, parts }
export function diffLines (beforeLines, afterLines, { ignoreWhitespace, wordDiff }) {
  const normalize = line => ignoreWhitespace ? line.replace(/\s+/g, ' ').trim() : line
  const a = beforeLines.map(normalize)
  const b = afterLines.map(normalize)
  const blocks = []
  const blockOf = type => {
    const last = blocks[blocks.length - 1]
    if (last && last.type === type) {
      return last
    }
    blocks.push(type === 'same' ? { type, lines: [] } : { type, removed: [], added: [] })
    return blocks[blocks.length - 1]
  }
  diffLists(a, b).forEach(op => {
    const before = op.a === undefined ? null : { number: op.a + 1, parts: whole(beforeLines[op.a]) }
    const after = op.b === undefined ? null : { number: op.b + 1, parts: whole(afterLines[op.b]) }
    if (op.type === 'same') {
      blockOf('same').lines.push({ before, after })
    } else {
      blockOf('change')[op.type].push(before || after)
    }
  })
  if (wordDiff) {
    blocks.filter(block => block.type === 'change').forEach(block => {
      block.removed.slice(0, block.added.length).forEach((line, i) => {
        const marked = diffWords(line.parts[0].text, block.added[i].parts[0].text)
        if (marked) {
          line.parts = marked.before
          block.added[i].parts = marked.after
        }
      })
    })
  }
  return blocks
}
