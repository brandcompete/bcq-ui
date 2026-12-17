import { parseShortcut, matchesShortcut } from '../components/command-palette/search.js'

// a keyboard shortcut for an element: v-shortcut="'mod+s'" clicks it (a field is focused instead), or
// v-shortcut="{ keys: 'mod+k' | ['mod+k', '/'], handler, disabled, inputs, repeat }"; mod is ⌘ on macOS, Ctrl elsewhere.
// one document listener for every element using it; the newest element wins when two use the same keys
const elements = []

const FIELDS = 'input, textarea, select, [contenteditable=""], [contenteditable="true"]'
const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || '')
// aria-keyshortcuts uses the KeyboardEvent names
const ARIA_NAMES = {
  mod: IS_MAC ? 'Meta' : 'Control',
  ctrl: 'Control',
  meta: 'Meta',
  alt: 'Alt',
  shift: 'Shift',
  esc: 'Escape',
  space: 'Space'
}

const normalize = value => {
  const options = typeof value === 'string' || Array.isArray(value)
    ? { keys: value }
    : value || {}
  const keys = [].concat(options.keys || []).filter(key => key)
  return {
    ...options,
    keys,
    parsed: keys.map(parseShortcut)
  }
}

const INTERACTIVE = `${FIELDS}, button, a[href], [tabindex], [role="button"]`

// a wrapper holding one field (e.g. bc-text-field's root) stands for it: the field gets the focus and the aria attribute
const actionTarget = el => {
  if (el.matches(INTERACTIVE)) {
    return el
  }
  const fields = el.querySelectorAll(FIELDS)
  return fields.length === 1 ? fields[0] : el
}

const ariaShortcuts = keys => keys.map(key => String(key).split('+').map(part => {
  const name = part.trim().toLowerCase()
  if (ARIA_NAMES[name]) {
    return ARIA_NAMES[name]
  }
  return name.length === 1 ? name.toUpperCase() : name.charAt(0).toUpperCase() + name.slice(1)
}).join('+')).join(' ')

// a disabled, hidden or inert element has no shortcut
const isAvailable = el => el.isConnected &&
  !el.disabled &&
  el.getAttribute('aria-disabled') !== 'true' &&
  !el.closest('[inert]') &&
  el.getClientRects().length > 0

const onKeyDown = $event => {
  if ($event.defaultPrevented) {
    return
  }
  const target = $event.target instanceof Element ? $event.target : null
  const typing = !!(target && target.closest(FIELDS))
  // newest first: e.g. a dialog's shortcut over the page's
  const el = [...elements].reverse().find(element => {
    const options = element._shortcut.options
    if (options.disabled || ($event.repeat && !options.repeat) || !isAvailable(element)) {
      return false
    }
    return options.parsed.some(parsed => {
      // while typing only shortcuts with ctrl/meta/alt, so '/' or 'n' still type (inputs: true/false decides itself)
      const allowed = options.inputs !== undefined ? options.inputs : parsed.ctrl || parsed.meta || parsed.alt
      return (!typing || allowed) && matchesShortcut($event, parsed)
    })
  })
  if (!el) {
    return
  }
  $event.preventDefault()
  const options = el._shortcut.options
  if (typeof options.handler === 'function') {
    options.handler($event, el)
  } else {
    const target = actionTarget(el)
    if (target.matches(FIELDS)) {
      target.focus()
    } else {
      target.click()
    }
  }
}

const setAria = (el, options) => {
  const target = actionTarget(el)
  if (options.keys.length && !options.disabled) {
    target.setAttribute('aria-keyshortcuts', ariaShortcuts(options.keys))
  } else {
    target.removeAttribute('aria-keyshortcuts')
  }
}

const Shortcut = {
  mounted (el, binding) {
    const options = normalize(binding.value)
    el._shortcut = { options }
    setAria(el, options)
    if (!elements.length) {
      document.addEventListener('keydown', onKeyDown)
    }
    elements.push(el)
  },
  updated (el, binding) {
    if (el._shortcut) {
      el._shortcut.options = normalize(binding.value)
      setAria(el, el._shortcut.options)
    }
  },
  unmounted (el) {
    const index = elements.indexOf(el)
    if (index !== -1) {
      elements.splice(index, 1)
    }
    delete el._shortcut
    if (!elements.length) {
      document.removeEventListener('keydown', onKeyDown)
    }
  }
}

export default Shortcut
