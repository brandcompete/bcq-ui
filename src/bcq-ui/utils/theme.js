import { channelsToColor, colorToOklch, isInGamut, parseColor } from '../components/color-picker/colors.js'

// theming: createTheme() turns base colors into the 18 variables each UI color has in variables.css (solid, soft,
// outline and ghost, light and dark), computed in OKLCH so the steps look even across hues, every text color
// reaching the contrast target on its background. applyTheme() sets them on the page, themeToCss() writes them as CSS.
// Names other than the built-in colors (e.g. brand) are custom colors: they also get the bg-<name>-<variant> classes
// colors.css has for the built-in ones, so color="brand" works on every component.

export const THEME_COLORS = ['primary', 'secondary', 'info', 'success', 'caution', 'danger', 'discovery']
const VARIANTS = ['solid', 'soft', 'outline', 'ghost']
// a custom color's name goes into class and variable names
const NAME_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/
// the <style> element of applyTheme() with the custom colors' classes
const STYLE_ATTRIBUTE = 'data-bcq-theme'

// the page backgrounds of variables.css (--bg-theme-light/-dark), which outline and ghost colors sit on
const DEFAULT_BACKGROUNDS = {
  light: 'rgb(255, 255, 255)',
  dark: 'rgb(33, 33, 33)'
}
// WCAG AA for normal text
const TEXT_CONTRAST = 4.5
// WCAG's minimum for UI elements: a dark theme's solid color against the dark page
const UI_CONTRAST = 3
// the text colors of solid backgrounds, as in variables.css
const LIGHT_TEXT = { r: 255, g: 255, b: 255, a: 1 }
const DARK_TEXT = { r: 13, g: 13, b: 13, a: 1 }
// below this OKLCH chroma a color counts as grey: its dark theme inverts it, as the default primary does
const GREY_CHROMA = 0.02
const GREY_INVERSION = 4
// the soft backgrounds: a pale tint (light), a dim one (dark)
const SOFT_LIGHTNESS = { light: 95, dark: 32 }
const SOFT_CHROMA = 0.04
// where text colors start looking before they are adjusted to the contrast target
const TEXT_START = { soft: { light: 48, dark: 72 }, plain: { light: 100, dark: 72 } }

const round = value => Math.round(value)
// whole channels, as the CSS is written: contrast is checked on what the page will show
const roundColor = color => ({ r: round(color.r), g: round(color.g), b: round(color.b), a: 1 })
export const rgbText = color => `rgb(${round(color.r)}, ${round(color.g)}, ${round(color.b)})`

const toColor = value => {
  if (value && typeof value === 'object' && 'r' in value) {
    return value
  }
  const parsed = parseColor(String(value))
  return parsed ? roundColor(parsed.color) : null
}

// WCAG relative luminance and contrast ratio
const luminance = ({ r, g, b }) => {
  const [red, green, blue] = [r, g, b].map(channel => {
    const value = channel / 255
    return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

export function contrastRatio (a, b) {
  const first = toColor(a)
  const second = toColor(b)
  if (!first || !second) {
    return null
  }
  const [lighter, darker] = [luminance(first), luminance(second)].sort((x, y) => y - x)
  return (lighter + 0.05) / (darker + 0.05)
}

// an OKLCH color (lightness 0-100) inside sRGB: the chroma is reduced until it fits, so the hue stays
const fromOklch = (l, c, h) => {
  const lightness = Math.min(100, Math.max(0, l))
  if (isInGamut({ l: lightness, c, h }, 'oklch')) {
    return roundColor(channelsToColor({ l: lightness, c, h }, 'oklch'))
  }
  let low = 0
  let high = c
  for (let step = 0; step < 16; step++) {
    const middle = (low + high) / 2
    if (isInGamut({ l: lightness, c: middle, h }, 'oklch')) {
      low = middle
    } else {
      high = middle
    }
  }
  return roundColor(channelsToColor({ l: lightness, c: low, h }, 'oklch'))
}

// a color of this hue and chroma with at least `target` contrast on `background`: from `start`, darker on light
// backgrounds and lighter on dark ones, one lightness step at a time (black or white at worst)
const readableOn = (background, { c, h }, start, target) => {
  const darker = luminance(background) > 0.18
  for (let l = start; darker ? l >= 0 : l <= 100; l += darker ? -1 : 1) {
    const color = fromOklch(l, c, h)
    if (contrastRatio(color, background) >= target) {
      return color
    }
  }
  return darker ? { r: 0, g: 0, b: 0, a: 1 } : { r: 255, g: 255, b: 255, a: 1 }
}

// the text of a solid background: white where it is readable, else near-black, else whichever reads better
const solidText = (background, target) => {
  const light = contrastRatio(LIGHT_TEXT, background)
  const dark = contrastRatio(DARK_TEXT, background)
  if (light >= target) {
    return LIGHT_TEXT
  }
  if (dark >= target) {
    return DARK_TEXT
  }
  return light >= dark ? LIGHT_TEXT : DARK_TEXT
}

// a solid background as given, unless neither text color reaches the target on it: then moved by the fewest
// lightness steps that let one of them (darker for white text, lighter for near-black)
const solidBackground = (color, target) => {
  if (contrastRatio(solidText(color, target), color) >= target) {
    return color
  }
  const { l, c, h } = colorToOklch(color)
  for (let step = 1; step <= 50; step++) {
    const darker = fromOklch(l - step, c, h)
    if (contrastRatio(LIGHT_TEXT, darker) >= target) {
      return darker
    }
    const lighter = fromOklch(l + step, c, h)
    if (contrastRatio(DARK_TEXT, lighter) >= target) {
      return lighter
    }
  }
  return color
}

// the 18 variables of one color; base: a color, or { light, dark } (taken as they are for the solid backgrounds)
const colorVariables = (name, base, backgrounds, target) => {
  const given = base && typeof base === 'object' && !('r' in base) ? base : { light: base }
  const givenLight = toColor(given.light || given.dark)
  if (!givenLight) {
    return null
  }
  const light = solidBackground(givenLight, target)
  const { l, c, h } = colorToOklch(light)
  const grey = c < GREY_CHROMA
  const hue = { c: grey ? 0 : c, h }
  // the dark theme's solid: given, or the base (greys inverted) lightened until it stands out from the dark page
  const darkSolid = given.dark ? solidBackground(toColor(given.dark) || light, target) : (() => {
    // greys turn round: near-black becomes near-white (a plain 100 - l would leave a dark grey a mid grey)
    const start = grey ? 100 - l / GREY_INVERSION : l
    const color = contrastRatio(fromOklch(start, hue.c, h), backgrounds.dark) >= UI_CONTRAST
      ? fromOklch(start, hue.c, h)
      : readableOn(backgrounds.dark, hue, start, UI_CONTRAST)
    return solidBackground(color, target)
  })()
  const softChroma = Math.min(hue.c * 0.3, SOFT_CHROMA)
  const softLight = fromOklch(SOFT_LIGHTNESS.light, softChroma, h)
  const softDark = fromOklch(SOFT_LIGHTNESS.dark, softChroma, h)
  // greys keep the text colors of the page (near-black, white), colors their hue
  const textOn = (background, theme, kind) => {
    const start = grey
      ? (theme === 'light' ? 5 : 100)
      : (kind === 'soft'
          ? (theme === 'light' ? Math.min(l, TEXT_START.soft.light) : Math.max(l, TEXT_START.soft.dark))
          : (theme === 'light' ? Math.min(l, TEXT_START.plain.light) : Math.max(l, TEXT_START.plain.dark)))
    return readableOn(background, hue, start, target)
  }
  const plainLight = textOn(backgrounds.light, 'light', 'plain')
  const plainDark = textOn(backgrounds.dark, 'dark', 'plain')
  const values = {
    [`--bg-${name}-solid`]: light,
    [`--text-${name}-solid`]: solidText(light, target),
    [`--bg-${name}-solid-dark`]: darkSolid,
    [`--text-${name}-solid-dark`]: solidText(darkSolid, target),
    [`--bg-${name}-soft`]: softLight,
    [`--text-${name}-soft`]: textOn(softLight, 'light', 'soft'),
    [`--bg-${name}-soft-dark`]: softDark,
    [`--text-${name}-soft-dark`]: textOn(softDark, 'dark', 'soft'),
    [`--bg-${name}-outline`]: backgrounds.light,
    [`--text-${name}-outline`]: plainLight,
    [`--outline-${name}-outline`]: plainLight,
    [`--bg-${name}-outline-dark`]: backgrounds.dark,
    [`--text-${name}-outline-dark`]: plainDark,
    [`--outline-${name}-outline-dark`]: plainDark,
    [`--bg-${name}-ghost`]: backgrounds.light,
    [`--text-${name}-ghost`]: plainLight,
    [`--bg-${name}-ghost-dark`]: backgrounds.dark,
    [`--text-${name}-ghost-dark`]: plainDark
  }
  const result = {}
  Object.keys(values).forEach(key => {
    result[key] = rgbText(values[key])
  })
  return result
}

// createTheme({ primary: '#3366ff', info: { light: '#0285ff', dark: '#4c85ff' } }, { background, contrast }):
// { '--bg-primary-solid': 'rgb(51, 102, 255)', ... } for the colors given (the others keep variables.css's values)
export function createTheme (colors = {}, options = {}) {
  const backgrounds = {
    light: toColor((options.background && options.background.light) || DEFAULT_BACKGROUNDS.light),
    dark: toColor((options.background && options.background.dark) || DEFAULT_BACKGROUNDS.dark)
  }
  const target = options.contrast || TEXT_CONTRAST
  const theme = {}
  Object.keys(colors || {}).forEach(name => {
    if (!NAME_PATTERN.test(name)) {
      if (typeof console !== 'undefined') {
        console.warn(`[bcq-ui] createTheme(): '${name}' can't be a color name (lowercase letters, digits and dashes)`)
      }
      return
    }
    const variables = colorVariables(name, colors[name], backgrounds, target)
    if (variables) {
      Object.assign(theme, variables)
    } else if (typeof console !== 'undefined') {
      console.warn(`[bcq-ui] createTheme(): '${colors[name]}' is not a color`)
    }
  })
  return theme
}

// a theme from createTheme(), or base colors to create one from
const asTheme = value => Object.keys(value || {}).some(key => key.startsWith('--')) ? value : createTheme(value)

// the custom colors of a theme: names with a --bg-<name>-solid variable that aren't built in
export function customColors (theme) {
  return Object.keys(asTheme(theme))
    .map(key => (key.match(/^--bg-(.+)-solid$/) || [])[1])
    .filter(name => name && !THEME_COLORS.includes(name))
}

// a custom color's classes, as colors.css writes them for the built-in colors
export function colorClasses (name) {
  return VARIANTS.map(variant => {
    const outline = variant === 'outline'
    const block = suffix => [
      `  background: var(--bg-${name}-${variant}${suffix});`,
      `  color: var(--text-${name}-${variant}${suffix});`,
      outline ? `  outline: solid 1px var(--outline-${name}-${variant}${suffix});` : null
    ].filter(Boolean).join('\n')
    return `.bg-${name}-${variant}\n{\n${block('')}\n}\n\n.bc-app-theme-dark .bg-${name}-${variant}\n{\n${block('-dark')}\n}\n`
  }).join('\n')
}

// :root { --bg-primary-solid: ...; ... }, e.g. for your copy of variables.css, followed by the classes of the custom
// colors (which belong in your own CSS, as colors.css has only the built-in ones)
export function themeToCss (theme, selector = ':root') {
  const variables = asTheme(theme)
  const lines = Object.keys(variables).map(key => `  ${key}: ${variables[key]};`)
  const classes = customColors(variables).map(colorClasses)
  return [`${selector}\n{\n${lines.join('\n')}\n}\n`, ...classes].join('\n')
}

// sets the variables on an element (default: the page's root element, so teleported panels get them too); returns a
// function that removes them again
export function applyTheme (theme, target) {
  const element = target || (typeof document !== 'undefined' ? document.documentElement : null)
  if (!element) {
    return () => {}
  }
  const variables = asTheme(theme)
  Object.keys(variables).forEach(key => element.style.setProperty(key, variables[key]))
  // the custom colors' classes, in a <style> of their own (classes can't be set on an element)
  const names = customColors(variables)
  let style = null
  if (names.length && typeof document !== 'undefined') {
    style = document.createElement('style')
    style.setAttribute(STYLE_ATTRIBUTE, names.join(' '))
    style.textContent = names.map(colorClasses).join('\n')
    document.head.appendChild(style)
  }
  return () => {
    Object.keys(variables).forEach(key => element.style.removeProperty(key))
    if (style) {
      style.remove()
    }
  }
}
