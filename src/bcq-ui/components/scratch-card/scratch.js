// which parts of the cover are scratched off, counted on a grid of cells: reading the canvas' pixels instead would be
// slow, and not allowed once an image of another site is drawn on it

// cells across the brush: more are more exact
const CELLS_PER_BRUSH = 5

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export const createGrid = (width, height, brush) => {
  const size = Math.max(3, brush / CELLS_PER_BRUSH)
  const columns = Math.max(1, Math.round(width / size))
  const rows = Math.max(1, Math.round(height / size))
  return { columns, rows, cellWidth: width / columns, cellHeight: height / rows, cells: new Uint8Array(columns * rows), cleared: 0 }
}

// marks the cells whose center is under a stroke from one point to another
export const clearStroke = (grid, from, to, radius) => {
  const { columns, rows, cellWidth, cellHeight, cells } = grid
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = dx * dx + dy * dy
  const column = x => clamp(Math.floor(x / cellWidth), 0, columns - 1)
  const row = y => clamp(Math.floor(y / cellHeight), 0, rows - 1)
  for (let r = row(Math.min(from.y, to.y) - radius); r <= row(Math.max(from.y, to.y) + radius); r++) {
    for (let c = column(Math.min(from.x, to.x) - radius); c <= column(Math.max(from.x, to.x) + radius); c++) {
      const index = r * columns + c
      if (!cells[index]) {
        const x = (c + 0.5) * cellWidth - from.x
        const y = (r + 0.5) * cellHeight - from.y
        // the nearest point of the stroke
        const share = length ? clamp((x * dx + y * dy) / length, 0, 1) : 0
        if (Math.hypot(x - share * dx, y - share * dy) <= radius) {
          cells[index] = 1
          grid.cleared++
        }
      }
    }
  }
}

// 0 to 100
export const clearedPercent = grid => (100 * grid.cleared) / grid.cells.length

// ---- the brush: bristles, each leaving its own streak. Nothing here is random: a resized card draws its strokes again,
// and they have to look the same

// px a bristle moves before it may lift off or touch down again, and how often it is lifted
const LIFT_LENGTH = 36
const LIFTED = 0.34

// 0 to 1, always the same for the same numbers
const noise = (a, b) => {
  const value = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return value - Math.floor(value)
}

// [{ x, y, width }], the places around the brush's middle: spread over a circle, so its middle leaves more streaks than its edge
export const createBristles = brush => {
  const count = Math.round(clamp(brush * 2.2, 20, 90))
  return Array.from({ length: count }, (value, index) => {
    const angle = noise(index, 1) * 2 * Math.PI
    const distance = Math.sqrt(noise(index, 2)) * (brush / 2)
    const width = Math.max(1.5, brush * (0.02 + 0.05 * noise(index, 3)))
    return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, width: Math.round(width * 2) / 2 }
  })
}

// one stretch of a stroke; turn: the brush is held differently in every stroke, so a second one takes what the first left;
// travelled: the px the stroke is long so far
export const drawBristles = (context, bristles, from, to, { turn, travelled }) => {
  const cos = Math.cos(turn)
  const sin = Math.sin(turn)
  // a tap: dots, which a line without a length isn't drawn as everywhere
  const tap = from.x === to.x && from.y === to.y
  const paths = {}
  bristles.forEach(({ x, y, width }, index) => {
    if (!tap && noise(index + turn, Math.floor(travelled / LIFT_LENGTH + noise(index, 4))) < LIFTED) {
      return
    }
    const dx = x * cos - y * sin
    const dy = x * sin + y * cos
    const path = paths[width] || (paths[width] = new Path2D())
    path.moveTo(from.x + dx, from.y + dy)
    path.lineTo(to.x + dx + (tap ? 0.1 : 0), to.y + dy)
  })
  context.lineCap = 'round'
  Object.keys(paths).forEach(width => {
    context.lineWidth = Number(width)
    context.stroke(paths[width])
  })
}
