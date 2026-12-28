import { NAMED_COLORS } from '../components/color-picker/colors.js'

// whether a color prop holds a CSS color (#hex, a function such as rgb() or var(), a named color) rather than a theme
// color's name. Decided from the text first: a server has no CSS.supports(), and a different answer there would stay on
// the page, as hydration doesn't repair styles. The browser is only asked about the rest, e.g. system colors
export function isCssColor (value) {
  const text = String(value).trim().toLowerCase()
  if (/^#[0-9a-f]{3,8}$/.test(text) || /^[a-z-]+\(/.test(text) || text === 'transparent' || text === 'currentcolor' || Object.hasOwn(NAMED_COLORS, text)) {
    return true
  }
  return typeof CSS !== 'undefined' && CSS.supports ? CSS.supports('color', text) : false
}
