// calls a function on a press outside the element: v-click-outside="close", or
// v-click-outside="{ handler, include: ['.toggle', element], disabled, focus }" (focus: also when the focus moves outside)
// one set of document listeners for every element using it
const elements = new Set()

const normalize = value => typeof value === 'function'
  ? { handler: value }
  : value || {}

// the element, and the include selectors/elements (a press on its toggle button isn't outside)
const isInside = (el, options, target) => {
  if (!(target instanceof Node)) {
    return false
  }
  if (el.contains(target)) {
    return true
  }
  return (options.include || []).some(item => {
    if (typeof item === 'string') {
      const element = target instanceof Element ? target : target.parentElement
      return !!(element && element.closest(item))
    }
    return item instanceof Node && item.contains(target)
  })
}

const notify = ($event, focus) => {
  elements.forEach(el => {
    const state = el._clickOutside
    const options = state.options
    // not the press or focus that rendered the element (it started before the element existed)
    if (options.disabled || typeof options.handler !== 'function' || $event.timeStamp < state.since) {
      return
    }
    if (focus && !options.focus) {
      return
    }
    // a press inside a shadow root: its composed path holds the real target
    const target = $event.composedPath ? $event.composedPath()[0] : $event.target
    if (!isInside(el, options, target)) {
      options.handler($event)
    }
  })
}

// pointerdown, not click: a press that starts inside and ends outside (selecting text, dragging) isn't outside
const onPointerDown = $event => notify($event, false)
const onFocusIn = $event => notify($event, true)

const ClickOutside = {
  mounted (el, binding) {
    el._clickOutside = {
      options: normalize(binding.value),
      since: typeof performance !== 'undefined' ? performance.now() : 0
    }
    if (!elements.size) {
      // capture: a handler stopping the event on its way can't hide it
      document.addEventListener('pointerdown', onPointerDown, true)
      document.addEventListener('focusin', onFocusIn, true)
    }
    elements.add(el)
  },
  updated (el, binding) {
    if (el._clickOutside) {
      el._clickOutside.options = normalize(binding.value)
    }
  },
  unmounted (el) {
    elements.delete(el)
    delete el._clickOutside
    if (!elements.size) {
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('focusin', onFocusIn, true)
    }
  }
}

export default ClickOutside
