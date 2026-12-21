// a QR code encoder (ISO/IEC 18004, model 2): numeric, alphanumeric or byte mode (UTF-8) for the whole text,
// versions 1-40, error correction levels L/M/Q/H, the mask with the lowest penalty. no dependencies, no side effects

// error correction levels: the format bits of each and their row in the tables below
export const LEVELS = {
  L: { index: 0, formatBits: 1 },
  M: { index: 1, formatBits: 0 },
  Q: { index: 2, formatBits: 3 },
  H: { index: 3, formatBits: 2 }
}

// per level and version (index 0 unused): error correction codewords per block, and the number of blocks
const ECC_CODEWORDS_PER_BLOCK = [
  [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30]
]

const ERROR_CORRECTION_BLOCKS = [
  [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81]
]

const ALPHANUMERIC_CHARSET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:'

// mode indicator and character count bits for versions 1-9, 10-26 and 27-40
const MODES = {
  numeric: { bits: 0x1, countBits: [10, 12, 14] },
  alphanumeric: { bits: 0x2, countBits: [9, 11, 13] },
  byte: { bits: 0x4, countBits: [8, 16, 16] }
}

const range = length => Array.from({ length }, (item, index) => index)

const getBit = (value, index) => ((value >>> index) & 1) !== 0

const appendBits = (buffer, value, length) => {
  range(length).reverse().forEach(index => buffer.push((value >>> index) & 1))
}

// the whole text in one segment, in the most compact mode it fits
const makeSegment = text => {
  if (/^[0-9]*$/.test(text)) {
    const bits = []
    for (let index = 0; index < text.length; index += 3) {
      const group = text.substring(index, index + 3)
      appendBits(bits, parseInt(group, 10), group.length * 3 + 1)
    }
    return { mode: MODES.numeric, count: text.length, bits }
  }
  if ([...text].every(char => ALPHANUMERIC_CHARSET.includes(char))) {
    const bits = []
    for (let index = 0; index + 1 < text.length; index += 2) {
      appendBits(bits, ALPHANUMERIC_CHARSET.indexOf(text[index]) * 45 + ALPHANUMERIC_CHARSET.indexOf(text[index + 1]), 11)
    }
    if (text.length % 2) {
      appendBits(bits, ALPHANUMERIC_CHARSET.indexOf(text[text.length - 1]), 6)
    }
    return { mode: MODES.alphanumeric, count: text.length, bits }
  }
  const bytes = new TextEncoder().encode(text)
  const bits = []
  bytes.forEach(byte => appendBits(bits, byte, 8))
  return { mode: MODES.byte, count: bytes.length, bits }
}

const countBitsFor = (mode, version) => mode.countBits[version < 10 ? 0 : version < 27 ? 1 : 2]

// the modules left for data and error correction once the function patterns are drawn
const rawDataModules = version => {
  let result = (16 * version + 128) * version + 64
  if (version >= 2) {
    const alignments = Math.floor(version / 7) + 2
    result -= (25 * alignments - 10) * alignments - 55
    if (version >= 7) {
      result -= 36
    }
  }
  return result
}

const dataCodewords = (version, level) => {
  return Math.floor(rawDataModules(version) / 8) - ECC_CODEWORDS_PER_BLOCK[level.index][version] * ERROR_CORRECTION_BLOCKS[level.index][version]
}

// reed-solomon over GF(2^8) with the polynomial 0x11d
const multiply = (x, y) => {
  let result = 0
  range(8).reverse().forEach(index => {
    result = (result << 1) ^ ((result >>> 7) * 0x11d)
    result ^= ((y >>> index) & 1) * x
  })
  return result
}

const divisor = degree => {
  const result = range(degree).map(() => 0)
  result[degree - 1] = 1
  let root = 1
  range(degree).forEach(() => {
    range(degree).forEach(index => {
      result[index] = multiply(result[index], root)
      if (index + 1 < degree) {
        result[index] ^= result[index + 1]
      }
    })
    root = multiply(root, 0x02)
  })
  return result
}

const remainder = (data, generator) => {
  const result = generator.map(() => 0)
  data.forEach(byte => {
    const factor = byte ^ result.shift()
    result.push(0)
    generator.forEach((coefficient, index) => {
      result[index] ^= multiply(coefficient, factor)
    })
  })
  return result
}

// splits the data into blocks, adds each block's error correction and interleaves them
const addErrorCorrection = (data, version, level) => {
  const blocks = ERROR_CORRECTION_BLOCKS[level.index][version]
  const eccLength = ECC_CODEWORDS_PER_BLOCK[level.index][version]
  const rawCodewords = Math.floor(rawDataModules(version) / 8)
  const shortBlocks = blocks - rawCodewords % blocks
  const shortBlockLength = Math.floor(rawCodewords / blocks)
  const generator = divisor(eccLength)
  let offset = 0
  const parts = range(blocks).map(index => {
    const block = data.slice(offset, offset + shortBlockLength - eccLength + (index < shortBlocks ? 0 : 1))
    offset += block.length
    const ecc = remainder(block, generator)
    // a placeholder, so all blocks have the same length while interleaving
    if (index < shortBlocks) {
      block.push(0)
    }
    return block.concat(ecc)
  })
  const codewords = []
  // the block of every codeword, to count the ones a logo covers per block
  const owners = []
  range(parts[0].length).forEach(column => {
    parts.forEach((part, index) => {
      if (column !== shortBlockLength - eccLength || index >= shortBlocks) {
        codewords.push(part[column])
        owners.push(index)
      }
    })
  })
  return { codewords, owners, blocks, eccLength }
}

const alignmentPositions = version => {
  if (version === 1) {
    return []
  }
  const count = Math.floor(version / 7) + 2
  const step = Math.floor((version * 8 + count * 3 + 5) / (count * 4 - 4)) * 2
  const result = [6]
  for (let position = version * 4 + 10; result.length < count; position -= step) {
    result.splice(1, 0, position)
  }
  return result
}

const MASKS = [
  (x, y) => (x + y) % 2 === 0,
  (x, y) => y % 2 === 0,
  (x, y) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => x * y % 2 + x * y % 3 === 0,
  (x, y) => (x * y % 2 + x * y % 3) % 2 === 0,
  (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0
]

// the matrix: modules[y][x] true for dark; functions[y][x] true for the finder/timing/alignment/format/version modules
const createMatrix = (version, level, codewords) => {
  const size = version * 4 + 17
  const modules = range(size).map(() => range(size).map(() => false))
  const functions = range(size).map(() => range(size).map(() => false))
  // the codeword of every data module (-1 for the others)
  const placed = range(size).map(() => range(size).map(() => -1))
  const setFunction = (x, y, dark) => {
    modules[y][x] = dark
    functions[y][x] = true
  }

  const drawFormatBits = mask => {
    const data = level.formatBits << 3 | mask
    let rest = data
    range(10).forEach(() => {
      rest = (rest << 1) ^ ((rest >>> 9) * 0x537)
    })
    const bits = (data << 10 | rest) ^ 0x5412
    range(6).forEach(index => setFunction(8, index, getBit(bits, index)))
    setFunction(8, 7, getBit(bits, 6))
    setFunction(8, 8, getBit(bits, 7))
    setFunction(7, 8, getBit(bits, 8))
    range(6).forEach(index => setFunction(5 - index, 8, getBit(bits, index + 9)))
    range(8).forEach(index => setFunction(size - 1 - index, 8, getBit(bits, index)))
    range(7).forEach(index => setFunction(8, size - 7 + index, getBit(bits, index + 8)))
    // the dark module
    setFunction(8, size - 8, true)
  }

  // timing patterns, then finders (with their separators), alignment patterns, format and version bits
  range(size).forEach(index => {
    setFunction(6, index, index % 2 === 0)
    setFunction(index, 6, index % 2 === 0)
  })
  ;[[3, 3], [size - 4, 3], [3, size - 4]].forEach(([x, y]) => {
    range(9).forEach(dy => range(9).forEach(dx => {
      const distance = Math.max(Math.abs(dx - 4), Math.abs(dy - 4))
      const column = x + dx - 4
      const row = y + dy - 4
      if (column >= 0 && column < size && row >= 0 && row < size) {
        setFunction(column, row, distance !== 2 && distance !== 4)
      }
    }))
  })
  const positions = alignmentPositions(version)
  positions.forEach((y, i) => positions.forEach((x, j) => {
    // not where the finders are
    if ((i === 0 && j === 0) || (i === 0 && j === positions.length - 1) || (i === positions.length - 1 && j === 0)) {
      return
    }
    range(5).forEach(dy => range(5).forEach(dx => {
      setFunction(x + dx - 2, y + dy - 2, Math.max(Math.abs(dx - 2), Math.abs(dy - 2)) !== 1)
    }))
  }))
  drawFormatBits(0)
  if (version >= 7) {
    let rest = version
    range(12).forEach(() => {
      rest = (rest << 1) ^ ((rest >>> 11) * 0x1f25)
    })
    const bits = version << 12 | rest
    range(18).forEach(index => {
      const a = size - 11 + index % 3
      const b = Math.floor(index / 3)
      setFunction(a, b, getBit(bits, index))
      setFunction(b, a, getBit(bits, index))
    })
  }

  // the codewords in the zigzag: two-module columns from the right, up and down in turn, skipping the timing column
  let bit = 0
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) {
      right = 5
    }
    const upward = ((right + 1) & 2) === 0
    range(size).forEach(vertical => {
      const y = upward ? size - 1 - vertical : vertical
      ;[right, right - 1].forEach(x => {
        if (!functions[y][x] && bit < codewords.length * 8) {
          modules[y][x] = getBit(codewords[bit >>> 3], 7 - (bit & 7))
          placed[y][x] = bit >>> 3
          bit++
        }
      })
    })
  }

  const applyMask = mask => {
    modules.forEach((row, y) => row.forEach((dark, x) => {
      if (!functions[y][x] && MASKS[mask](x, y)) {
        row[x] = !dark
      }
    }))
  }

  // every mask is tried; xor-ing twice restores the matrix
  let best = 0
  let lowest = Infinity
  MASKS.forEach((test, mask) => {
    applyMask(mask)
    drawFormatBits(mask)
    const score = penalty(modules)
    if (score < lowest) {
      lowest = score
      best = mask
    }
    applyMask(mask)
  })
  applyMask(best)
  drawFormatBits(best)
  return { size, modules, functions, mask: best, placed }
}

// the penalty rules: runs of five or more, 2x2 blocks, finder-like patterns, the share of dark modules
const FINDER_LIKE = [[1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1]]

const penalty = modules => {
  const size = modules.length
  const columns = range(size).map(x => modules.map(row => row[x]))
  let result = 0
  modules.concat(columns).forEach(line => {
    let run = 1
    line.forEach((dark, index) => {
      if (index === 0) {
        return
      }
      if (dark === line[index - 1]) {
        run++
        if (index === size - 1 && run >= 5) {
          result += run - 2
        }
        return
      }
      if (run >= 5) {
        result += run - 2
      }
      run = 1
    })
    range(size - 10).forEach(start => {
      FINDER_LIKE.forEach(pattern => {
        if (pattern.every((value, offset) => line[start + offset] === (value === 1))) {
          result += 40
        }
      })
    })
  })
  let dark = 0
  modules.forEach((row, y) => row.forEach((value, x) => {
    if (value) {
      dark++
    }
    if (x < size - 1 && y < size - 1 && value === row[x + 1] && value === modules[y + 1][x] && value === modules[y + 1][x + 1]) {
      result += 3
    }
  }))
  const total = size * size
  result += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10
  return result
}

// public: the centered square a logo of share (of the width) covers, in modules: the modules with x + 1 > start
// and x < end (the same for y) are left out
export const clearedArea = (size, share) => {
  const side = size * share
  const start = (size - side) / 2
  return { start, end: start + side }
}

// the share of a block's error correction a logo may use up: the rest is left for smudges and bad light
const LOGO_DAMAGE_SHARE = 0.8

// public: the QR code of a text. level is the lowest error correction level (raised while the code keeps its size),
// version the smallest one to use, clear the share of the width a logo covers in the middle (the version is raised
// until every block can still restore the codewords under it). returns { version, level, size, modules, functions,
// mask }; throws if the text is too long even for version 40
export const encode = (text, { level = 'M', version = 1, clear = 0 } = {}) => {
  const segment = makeSegment(String(text))
  const lowest = LEVELS[level] || LEVELS.M
  const usedBits = forVersion => 4 + countBitsFor(segment.mode, forVersion) + segment.bits.length
  const fits = (forVersion, forLevel) => {
    return segment.count < 2 ** countBitsFor(segment.mode, forVersion) && usedBits(forVersion) <= dataCodewords(forVersion, forLevel) * 8
  }

  const build = forVersion => {
    // a higher level when it fits in the same size
    let forLevel = lowest
    ;['M', 'Q', 'H'].forEach(name => {
      if (LEVELS[name].index > forLevel.index && fits(forVersion, LEVELS[name])) {
        forLevel = LEVELS[name]
      }
    })
    const bits = []
    appendBits(bits, segment.mode.bits, 4)
    appendBits(bits, segment.count, countBitsFor(segment.mode, forVersion))
    segment.bits.forEach(value => bits.push(value))
    const capacity = dataCodewords(forVersion, forLevel) * 8
    // terminator, then to a whole byte, then the alternating pad bytes
    appendBits(bits, 0, Math.min(4, capacity - bits.length))
    appendBits(bits, 0, (8 - bits.length % 8) % 8)
    for (let pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11) {
      appendBits(bits, pad, 8)
    }
    const data = range(bits.length / 8).map(index => bits.slice(index * 8, index * 8 + 8).reduce((byte, value) => byte << 1 | value, 0))
    const { codewords, owners, blocks, eccLength } = addErrorCorrection(data, forVersion, forLevel)
    const { placed, ...matrix } = createMatrix(forVersion, forLevel, codewords)
    const levelName = Object.keys(LEVELS).find(name => LEVELS[name] === forLevel)
    const result = { version: forVersion, level: levelName, ...matrix }
    if (!clear) {
      return result
    }
    // the codewords under the logo, counted per block
    const area = clearedArea(matrix.size, clear)
    const covered = new Set()
    placed.forEach((row, y) => row.forEach((codeword, x) => {
      if (codeword >= 0 && x + 1 > area.start && x < area.end && y + 1 > area.start && y < area.end) {
        covered.add(codeword)
      }
    }))
    const damage = range(blocks).map(() => 0)
    covered.forEach(codeword => damage[owners[codeword]]++)
    return Math.max(...damage) <= Math.floor(eccLength / 2 * LOGO_DAMAGE_SHARE) ? result : null
  }

  for (let forVersion = Math.min(Math.max(parseInt(version, 10) || 1, 1), 40); forVersion <= 40; forVersion++) {
    if (fits(forVersion, lowest)) {
      const result = build(forVersion)
      if (result) {
        return result
      }
    }
  }
  throw new RangeError('The text is too long for a QR code')
}
