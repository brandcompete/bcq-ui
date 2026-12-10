// color parsing, conversion and formatting for bc-color-picker, no dependencies.
// colors are { r, g, b, a } with r/g/b 0-255 (floats, clamped into sRGB) and a 0-1.
// formats: 'hex', 'rgb', 'hsl', 'lab' (CSS lab(), D50), 'lch' (lab's polar form), 'oklch' (oklab's polar form)
// and 'named' (the CSS named colors). lab, lch and oklch reach beyond sRGB: such colors are clipped into it

export const FORMATS = ['hex', 'rgb', 'hsl', 'lab', 'lch', 'oklch', 'named']

// formats whose channels can describe colors outside sRGB
export const WIDE_GAMUT_FORMATS = ['lab', 'lch', 'oklch']

// the CSS named colors (CSS Color 4), aliases included (aqua/cyan, fuchsia/magenta, gray/grey, ...)
export const NAMED_COLORS = {
  aliceblue: '#f0f8ff', antiquewhite: '#faebd7', aqua: '#00ffff', aquamarine: '#7fffd4', azure: '#f0ffff',
  beige: '#f5f5dc', bisque: '#ffe4c4', black: '#000000', blanchedalmond: '#ffebcd', blue: '#0000ff',
  blueviolet: '#8a2be2', brown: '#a52a2a', burlywood: '#deb887', cadetblue: '#5f9ea0', chartreuse: '#7fff00',
  chocolate: '#d2691e', coral: '#ff7f50', cornflowerblue: '#6495ed', cornsilk: '#fff8dc', crimson: '#dc143c',
  cyan: '#00ffff', darkblue: '#00008b', darkcyan: '#008b8b', darkgoldenrod: '#b8860b', darkgray: '#a9a9a9',
  darkgreen: '#006400', darkgrey: '#a9a9a9', darkkhaki: '#bdb76b', darkmagenta: '#8b008b', darkolivegreen: '#556b2f',
  darkorange: '#ff8c00', darkorchid: '#9932cc', darkred: '#8b0000', darksalmon: '#e9967a', darkseagreen: '#8fbc8f',
  darkslateblue: '#483d8b', darkslategray: '#2f4f4f', darkslategrey: '#2f4f4f', darkturquoise: '#00ced1',
  darkviolet: '#9400d3', deeppink: '#ff1493', deepskyblue: '#00bfff', dimgray: '#696969', dimgrey: '#696969',
  dodgerblue: '#1e90ff', firebrick: '#b22222', floralwhite: '#fffaf0', forestgreen: '#228b22', fuchsia: '#ff00ff',
  gainsboro: '#dcdcdc', ghostwhite: '#f8f8ff', gold: '#ffd700', goldenrod: '#daa520', gray: '#808080',
  green: '#008000', greenyellow: '#adff2f', grey: '#808080', honeydew: '#f0fff0', hotpink: '#ff69b4',
  indianred: '#cd5c5c', indigo: '#4b0082', ivory: '#fffff0', khaki: '#f0e68c', lavender: '#e6e6fa',
  lavenderblush: '#fff0f5', lawngreen: '#7cfc00', lemonchiffon: '#fffacd', lightblue: '#add8e6', lightcoral: '#f08080',
  lightcyan: '#e0ffff', lightgoldenrodyellow: '#fafad2', lightgray: '#d3d3d3', lightgreen: '#90ee90',
  lightgrey: '#d3d3d3', lightpink: '#ffb6c1', lightsalmon: '#ffa07a', lightseagreen: '#20b2aa',
  lightskyblue: '#87cefa', lightslategray: '#778899', lightslategrey: '#778899', lightsteelblue: '#b0c4de',
  lightyellow: '#ffffe0', lime: '#00ff00', limegreen: '#32cd32', linen: '#faf0e6', magenta: '#ff00ff',
  maroon: '#800000', mediumaquamarine: '#66cdaa', mediumblue: '#0000cd', mediumorchid: '#ba55d3',
  mediumpurple: '#9370db', mediumseagreen: '#3cb371', mediumslateblue: '#7b68ee', mediumspringgreen: '#00fa9a',
  mediumturquoise: '#48d1cc', mediumvioletred: '#c71585', midnightblue: '#191970', mintcream: '#f5fffa',
  mistyrose: '#ffe4e1', moccasin: '#ffe4b5', navajowhite: '#ffdead', navy: '#000080', oldlace: '#fdf5e6',
  olive: '#808000', olivedrab: '#6b8e23', orange: '#ffa500', orangered: '#ff4500', orchid: '#da70d6',
  palegoldenrod: '#eee8aa', palegreen: '#98fb98', paleturquoise: '#afeeee', palevioletred: '#db7093',
  papayawhip: '#ffefd5', peachpuff: '#ffdab9', peru: '#cd853f', pink: '#ffc0cb', plum: '#dda0dd',
  powderblue: '#b0e0e6', purple: '#800080', rebeccapurple: '#663399', red: '#ff0000', rosybrown: '#bc8f8f',
  royalblue: '#4169e1', saddlebrown: '#8b4513', salmon: '#fa8072', sandybrown: '#f4a460', seagreen: '#2e8b57',
  seashell: '#fff5ee', sienna: '#a0522d', silver: '#c0c0c0', skyblue: '#87ceeb', slateblue: '#6a5acd',
  slategray: '#708090', slategrey: '#708090', snow: '#fffafa', springgreen: '#00ff7f', steelblue: '#4682b4',
  tan: '#d2b48c', teal: '#008080', thistle: '#d8bfd8', tomato: '#ff6347', turquoise: '#40e0d0', violet: '#ee82ee',
  wheat: '#f5deb3', white: '#ffffff', whitesmoke: '#f5f5f5', yellow: '#ffff00', yellowgreen: '#9acd32'
}

// the slider channels of each format (alpha is a separate slider); hex is edited as rgb. label is a key of the
// picker's labels prop
export const CHANNELS = {
  rgb: [
    { key: 'r', label: 'red', min: 0, max: 255 },
    { key: 'g', label: 'green', min: 0, max: 255 },
    { key: 'b', label: 'blue', min: 0, max: 255 }
  ],
  hsl: [
    { key: 'h', label: 'hue', min: 0, max: 360 },
    { key: 's', label: 'saturation', min: 0, max: 100 },
    { key: 'l', label: 'lightness', min: 0, max: 100 }
  ],
  lab: [
    { key: 'l', label: 'lightness', min: 0, max: 100 },
    { key: 'a', label: 'greenRed', min: -125, max: 125 },
    { key: 'b', label: 'blueYellow', min: -125, max: 125 }
  ],
  lch: [
    { key: 'l', label: 'lightness', min: 0, max: 100 },
    { key: 'c', label: 'chroma', min: 0, max: 150 },
    { key: 'h', label: 'hue', min: 0, max: 360 }
  ],
  // oklch lightness is kept as a percentage; chroma is small, so its slider steps in thousandths
  oklch: [
    { key: 'l', label: 'lightness', min: 0, max: 100 },
    { key: 'c', label: 'chroma', min: 0, max: 0.4, step: 0.001, decimals: 3 },
    { key: 'h', label: 'hue', min: 0, max: 360 }
  ]
}

// chroma below this is rounding noise (e.g. white converted from lab), not a hue
const GREY_CHROMA = {
  lch: 0.02,
  oklch: 0.00005
}

// linear channels this far outside 0-1 still count as sRGB (rounding noise)
const GAMUT_TOLERANCE = 0.0005

// channel differences below this are rounding noise (e.g. white converted from lab), not a hue
const GREY_DELTA = 1e-4

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const round = (value, decimals = 0) => {
  const factor = Math.pow(10, decimals)
  // + 0 turns -0 into 0
  return Math.round(value * factor) / factor + 0
}

const toNumber = (text, percentScale) => {
  if (text === 'none') {
    return 0
  }
  if (/%$/.test(text)) {
    const value = parseFloat(text)
    return isNaN(value) ? NaN : value * percentScale / 100
  }
  return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(text) ? parseFloat(text) : NaN
}

const toHue = text => {
  const match = /^([+-]?(?:\d+\.?\d*|\.\d+))(deg|turn|rad|grad)?$/.exec(text)
  if (text === 'none') {
    return 0
  }
  if (!match) {
    return NaN
  }
  const value = parseFloat(match[1])
  const factors = { deg: 1, turn: 360, rad: 180 / Math.PI, grad: .9 }
  const hue = value * factors[match[2] || 'deg']
  return ((hue % 360) + 360) % 360
}

const toAlpha = text => text === undefined ? 1 : clamp(toNumber(text, 1), 0, 1)

const makeColor = (r, g, b, a) => ({
  r: clamp(r, 0, 255),
  g: clamp(g, 0, 255),
  b: clamp(b, 0, 255),
  a: clamp(a, 0, 1)
})

// --- conversions -------------------------------------------------------------------------------------------------

export const hexToColor = hex => {
  let digits = hex.replace('#', '')
  if (digits.length < 6) {
    digits = digits.split('').map(digit => digit + digit).join('')
  }
  const channel = index => parseInt(digits.slice(index * 2, index * 2 + 2), 16)
  return makeColor(channel(0), channel(1), channel(2), digits.length === 8 ? channel(3) / 255 : 1)
}

export const hslToColor = ({ h, s, l }, a = 1) => {
  const saturation = clamp(s, 0, 100) / 100
  const lightness = clamp(l, 0, 100) / 100
  const k = n => (n + h / 30) % 12
  const f = n => lightness - saturation * Math.min(lightness, 1 - lightness) * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))
  return makeColor(f(0) * 255, f(8) * 255, f(4) * 255, a)
}

export const colorToHsl = ({ r, g, b }, previousHue = 0) => {
  const red = r / 255
  const green = g / 255
  const blue = b / 255
  const max = Math.max(red, green, blue)
  const min = Math.min(red, green, blue)
  const l = (max + min) / 2
  const delta = max - min
  if (delta < GREY_DELTA || l > 1 - GREY_DELTA || l < GREY_DELTA) {
    // greys have no hue: keep the one the user had
    return { h: previousHue, s: 0, l: l * 100 }
  }
  const s = delta / (1 - Math.abs(2 * l - 1))
  let h = max === red ? ((green - blue) / delta) % 6 : max === green ? (blue - red) / delta + 2 : (red - green) / delta + 4
  h = ((h * 60) + 360) % 360
  return { h, s: s * 100, l: l * 100 }
}

// hsv (h 0-360, s/v 0-1) is what the saturation/brightness area edits
export const hsvToColor = ({ h, s, v }, a = 1) => {
  const f = n => {
    const k = (n + h / 60) % 6
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1))
  }
  return makeColor(f(5) * 255, f(3) * 255, f(1) * 255, a)
}

export const colorToHsv = ({ r, g, b }, previousHue = 0) => {
  const red = r / 255
  const green = g / 255
  const blue = b / 255
  const max = Math.max(red, green, blue)
  const min = Math.min(red, green, blue)
  const delta = max - min
  let h = previousHue
  if (delta >= GREY_DELTA) {
    h = max === red ? ((green - blue) / delta) % 6 : max === green ? (blue - red) / delta + 2 : (red - green) / delta + 4
    h = ((h * 60) + 360) % 360
  }
  return { h, s: max < GREY_DELTA || delta < GREY_DELTA ? 0 : delta / max, v: max }
}

const multiply = (matrix, vector) => matrix.map(row => row[0] * vector[0] + row[1] * vector[1] + row[2] * vector[2])

// CSS Color 4 matrices: linear sRGB <-> XYZ D65, and the Bradford adaptation D65 <-> D50 (CSS lab() is D50)
const SRGB_TO_XYZ = [
  [0.41239079926595934, 0.357584339383878, 0.1804807884018343],
  [0.21263900587151027, 0.715168678767756, 0.07219231536073371],
  [0.01933081871559182, 0.11919477979462598, 0.9505321522496607]
]
const XYZ_TO_SRGB = [
  [3.2409699419045226, -1.537383177570094, -0.4986107602930034],
  [-0.9692436362808796, 1.8759675015077202, 0.04155505740717559],
  [0.05563007969699366, -0.20397695888897652, 1.0569715142428786]
]
const D65_TO_D50 = [
  [1.0479298208405488, 0.022946793341019088, -0.05019222954313557],
  [0.029627815688159344, 0.990434484573249, -0.01707382502938514],
  [-0.009243058152591178, 0.015055144896577895, 0.7518742899580008]
]
const D50_TO_D65 = [
  [0.9554734527042182, -0.023098536874261423, 0.0632593086610217],
  [-0.028369706963208136, 1.0099954580058226, 0.021041398966943008],
  [0.012314001688319899, -0.020507696433477912, 1.3303659366080753]
]
const D50_WHITE = [0.3457 / 0.3585, 1, (1 - 0.3457 - 0.3585) / 0.3585]
const EPSILON = 216 / 24389
const KAPPA = 24389 / 27

const toLinear = channel => {
  const c = channel / 255
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

const fromLinear = channel => {
  const c = channel <= 0.0031308 ? channel * 12.92 : 1.055 * Math.pow(channel, 1 / 2.4) - 0.055
  return c * 255
}

export const colorToLab = ({ r, g, b }) => {
  const xyz = multiply(D65_TO_D50, multiply(SRGB_TO_XYZ, [toLinear(r), toLinear(g), toLinear(b)]))
  const [fx, fy, fz] = xyz.map((value, index) => {
    const t = value / D50_WHITE[index]
    return t > EPSILON ? Math.cbrt(t) : (KAPPA * t + 16) / 116
  })
  return { l: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) }
}

// linear sRGB (not clipped) of a lab color
const labToLinear = ({ l, a, b }) => {
  const fy = (l + 16) / 116
  const fx = a / 500 + fy
  const fz = fy - b / 200
  const x = Math.pow(fx, 3) > EPSILON ? Math.pow(fx, 3) : (116 * fx - 16) / KAPPA
  const y = l > KAPPA * EPSILON ? Math.pow(fy, 3) : l / KAPPA
  const z = Math.pow(fz, 3) > EPSILON ? Math.pow(fz, 3) : (116 * fz - 16) / KAPPA
  return multiply(XYZ_TO_SRGB, multiply(D50_TO_D65, [x * D50_WHITE[0], y * D50_WHITE[1], z * D50_WHITE[2]]))
}

// oklab (Björn Ottosson's matrices, as in CSS Color 4), l 0-1
const LINEAR_TO_LMS = [
  [0.4122214708, 0.5363325363, 0.0514459929],
  [0.2119034982, 0.6806995451, 0.1073969566],
  [0.0883024619, 0.2817188376, 0.6299787005]
]
const LMS_TO_OKLAB = [
  [0.2104542553, 0.7936177850, -0.0040720468],
  [1.9779984951, -2.4285922050, 0.4505937099],
  [0.0259040371, 0.7827717662, -0.8086757660]
]
const OKLAB_TO_LMS = [
  [1, 0.3963377774, 0.2158037573],
  [1, -0.1055613458, -0.0638541728],
  [1, -0.0894841775, -1.2914855480]
]
const LMS_TO_LINEAR = [
  [4.0767416621, -3.3077115913, 0.2309699292],
  [-1.2684380046, 2.6097574011, -0.3413193965],
  [-0.0041960863, -0.7034186147, 1.7076147010]
]

const colorToOklab = ({ r, g, b }) => {
  const lms = multiply(LINEAR_TO_LMS, [toLinear(r), toLinear(g), toLinear(b)]).map(Math.cbrt)
  const [l, a, bValue] = multiply(LMS_TO_OKLAB, lms)
  return { l, a, b: bValue }
}

const oklabToLinear = ({ l, a, b }) => {
  const lms = multiply(OKLAB_TO_LMS, [l, a, b]).map(value => value * value * value)
  return multiply(LMS_TO_LINEAR, lms)
}

// polar forms: hue in degrees, kept (previousHue) for greys, which have none
const toPolar = (a, b, greyChroma, previousHue) => {
  const c = Math.sqrt(a * a + b * b)
  if (c < greyChroma) {
    return { c: 0, h: previousHue }
  }
  return { c, h: ((Math.atan2(b, a) * 180 / Math.PI) + 360) % 360 }
}

const fromPolar = (c, h) => {
  const angle = h * Math.PI / 180
  return { a: c * Math.cos(angle), b: c * Math.sin(angle) }
}

export const colorToLch = (color, previousHue = 0) => {
  const { l, a, b } = colorToLab(color)
  return { l, ...toPolar(a, b, GREY_CHROMA.lch, previousHue) }
}

export const colorToOklch = (color, previousHue = 0) => {
  const { l, a, b } = colorToOklab(color)
  return { l: l * 100, ...toPolar(a, b, GREY_CHROMA.oklch, previousHue) }
}

// linear sRGB (not clipped) of a format's channels
const channelsToLinear = (channels, format) => {
  if (format === 'lab') {
    return labToLinear(channels)
  }
  if (format === 'lch') {
    return labToLinear({ l: channels.l, ...fromPolar(Math.max(0, channels.c), channels.h) })
  }
  if (format === 'oklch') {
    return oklabToLinear({ l: channels.l / 100, ...fromPolar(Math.max(0, channels.c), channels.h) })
  }
  return null
}

// colors outside sRGB are clipped (each channel clamped)
const linearToColor = (linear, alpha) => {
  const [red, green, blue] = linear.map(channel => fromLinear(clamp(channel, 0, 1)))
  return makeColor(red, green, blue, alpha)
}

export const labToColor = (channels, alpha = 1) => linearToColor(labToLinear(channels), alpha)

// whether a format's channels describe a color inside sRGB (formats that can't leave it always are)
export const isInGamut = (channels, format) => {
  const linear = channelsToLinear(channels, format)
  return !linear || linear.every(channel => channel >= -GAMUT_TOLERANCE && channel <= 1 + GAMUT_TOLERANCE)
}

// --- named colors ----------------------------------------------------------------------------------------------

// one entry per distinct color (the first name of aliases), sorted by hue for the swatch grid; greys last, light to dark
export const namedColorList = () => {
  const seen = {}
  const list = []
  Object.keys(NAMED_COLORS).forEach(name => {
    const hex = NAMED_COLORS[name]
    if (!seen[hex]) {
      seen[hex] = true
      const color = hexToColor(hex)
      list.push({ name, hex, hsl: colorToHsl(color) })
    }
  })
  const isGrey = item => item.hsl.s < 8
  return list.sort((first, second) => {
    if (isGrey(first) !== isGrey(second)) {
      return isGrey(first) ? 1 : -1
    }
    if (isGrey(first)) {
      return second.hsl.l - first.hsl.l
    }
    return first.hsl.h - second.hsl.h || second.hsl.l - first.hsl.l
  }).map(item => ({ name: item.name, hex: item.hex }))
}

// lab values of the named colors, computed once
let namedLabs = null

// the named color closest to a color (distance in lab, which follows perceived differences better than rgb)
export const nearestNamedColor = (color, preferred) => {
  const hex = colorToHex(color, false)
  if (preferred && NAMED_COLORS[preferred] === hex) {
    return preferred
  }
  if (!namedLabs) {
    namedLabs = Object.keys(NAMED_COLORS).map(name => ({ name, lab: colorToLab(hexToColor(NAMED_COLORS[name])) }))
  }
  const lab = colorToLab(color)
  let nearest = null
  let distance = Infinity
  namedLabs.forEach(({ name, lab: other }) => {
    const current = Math.pow(lab.l - other.l, 2) + Math.pow(lab.a - other.a, 2) + Math.pow(lab.b - other.b, 2)
    if (current < distance) {
      distance = current
      nearest = name
    }
  })
  return nearest
}

// --- parsing -----------------------------------------------------------------------------------------------------

// returns { format, color, channels, style } or null for text that isn't a supported color.
// style keeps how the value was written, so emitted values look like the v-model's: legacy (comma syntax),
// upper (hex digits) and name (the named color, aliases kept)
export const parseColor = input => {
  if (typeof input !== 'string') {
    return null
  }
  const text = input.trim()
  const lower = text.toLowerCase()
  if (/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(lower)) {
    const color = hexToColor(lower)
    return { format: 'hex', color, channels: { r: color.r, g: color.g, b: color.b }, style: { upper: /[A-F]/.test(text) } }
  }
  if (lower === 'transparent') {
    return { format: 'named', color: makeColor(0, 0, 0, 0), channels: {}, style: { name: 'transparent' } }
  }
  if (NAMED_COLORS[lower]) {
    return { format: 'named', color: hexToColor(NAMED_COLORS[lower]), channels: {}, style: { name: lower } }
  }
  const match = /^(rgba?|hsla?|lab|lch|oklch)\(\s*(.*?)\s*\)$/.exec(lower)
  if (!match) {
    return null
  }
  const name = match[1]
  const legacy = match[2].includes(',')
  let parts
  let alpha
  if (legacy) {
    parts = match[2].split(/\s*,\s*/)
    alpha = parts.length === 4 ? parts.pop() : undefined
    if (WIDE_GAMUT_FORMATS.includes(name) || parts.length !== 3) {
      return null
    }
  } else {
    const [main, alphaPart, extra] = match[2].split(/\s*\/\s*/)
    if (extra !== undefined || (alphaPart !== undefined && !alphaPart)) {
      return null
    }
    parts = main.split(/\s+/)
    alpha = alphaPart
    if (parts.length !== 3) {
      return null
    }
  }
  const a = toAlpha(alpha)
  let result = null
  if (name.startsWith('rgb')) {
    const [r, g, b] = parts.map(part => toNumber(part, 255))
    if (![r, g, b].some(isNaN)) {
      const color = makeColor(r, g, b, a)
      result = { format: 'rgb', color, channels: { r: color.r, g: color.g, b: color.b } }
    }
  } else if (name.startsWith('hsl')) {
    const h = toHue(parts[0])
    const s = toNumber(parts[1], 100)
    const l = toNumber(parts[2], 100)
    if (![h, s, l].some(isNaN)) {
      const channels = { h, s: clamp(s, 0, 100), l: clamp(l, 0, 100) }
      result = { format: 'hsl', color: hslToColor(channels, a), channels }
    }
  } else if (name === 'lab') {
    const l = toNumber(parts[0], 100)
    const labA = toNumber(parts[1], 125)
    const labB = toNumber(parts[2], 125)
    if (![l, labA, labB].some(isNaN)) {
      const channels = { l: clamp(l, 0, 100), a: labA, b: labB }
      result = { format: 'lab', color: labToColor(channels, a), channels }
    }
  } else {
    // oklch lightness is 0-1 as a number, lch's 0-100; chroma percentages are of 150 (lch) or 0.4 (oklch)
    const oklch = name === 'oklch'
    const lightness = toNumber(parts[0], 100)
    const l = oklch && !/%$/.test(parts[0]) ? lightness * 100 : lightness
    const c = toNumber(parts[1], oklch ? 0.4 : 150)
    const h = toHue(parts[2])
    if (![l, c, h].some(isNaN)) {
      const channels = { l: clamp(l, 0, 100), c: Math.max(0, c), h }
      result = { format: name, color: channelsToColor(channels, name, a), channels }
    }
  }
  if (result) {
    result.style = { legacy }
  }
  return result
}

// --- formatting ----------------------------------------------------------------------------------------------------

const hexPair = value => Math.round(value).toString(16).padStart(2, '0')

export const colorToHex = (color, withAlpha = true) => {
  const alpha = withAlpha && round(color.a, 2) < 1 ? hexPair(color.a * 255) : ''
  return `#${hexPair(color.r)}${hexPair(color.g)}${hexPair(color.b)}${alpha}`
}

// the channels of a format, from a color (hsl keeps a grey's hue)
export const colorToChannels = (color, format, previousHue = 0) => {
  if (format === 'hsl') {
    return colorToHsl(color, previousHue)
  }
  if (format === 'lab') {
    return colorToLab(color)
  }
  if (format === 'lch') {
    return colorToLch(color, previousHue)
  }
  if (format === 'oklch') {
    return colorToOklch(color, previousHue)
  }
  if (format === 'named') {
    return {}
  }
  return { r: color.r, g: color.g, b: color.b }
}

export const channelsToColor = (channels, format, alpha = 1) => {
  if (format === 'hsl') {
    return hslToColor(channels, alpha)
  }
  const linear = channelsToLinear(channels, format)
  if (linear) {
    return linearToColor(linear, alpha)
  }
  return makeColor(channels.r, channels.g, channels.b, alpha)
}

// the CSS text of a color in a format; channels (optional) are used as they are, so slider values aren't changed
// by a round trip through rgb
export const formatColor = (color, format, style = {}, channels) => {
  const a = round(color.a, 2)
  const values = channels || colorToChannels(color, format)
  if (format === 'named') {
    if (a === 0 && style.name === 'transparent') {
      return 'transparent'
    }
    return nearestNamedColor(color, style.name)
  }
  if (format === 'hex') {
    const hex = colorToHex({ ...color, ...(channels ? { r: values.r, g: values.g, b: values.b } : {}) })
    return style.upper ? hex.toUpperCase() : hex
  }
  let parts
  if (format === 'rgb') {
    parts = [round(values.r), round(values.g), round(values.b)]
  } else if (format === 'hsl') {
    parts = [round(values.h), `${round(values.s)}%`, `${round(values.l)}%`]
  } else if (format === 'lab') {
    parts = [round(values.l, 2), round(values.a, 2), round(values.b, 2)]
  } else if (format === 'lch') {
    parts = [round(values.l, 2), round(values.c, 2), round(values.h, 2)]
  } else {
    parts = [`${round(values.l, 2)}%`, round(values.c, 4), round(values.h, 2)]
  }
  if (style.legacy && !WIDE_GAMUT_FORMATS.includes(format)) {
    return a < 1 ? `${format}a(${parts.join(', ')}, ${a})` : `${format}(${parts.join(', ')})`
  }
  return a < 1 ? `${format}(${parts.join(' ')} / ${a})` : `${format}(${parts.join(' ')})`
}
