// calls the directive's value (a function) on window resize, and once on mount unless v-resize.quiet
const Resize = {
  mounted (el, binding) {
    const callback = binding.value
    const options = { passive: true }
    window.addEventListener('resize', callback, options)
    el._onResize = { callback, options }
    if (!binding.modifiers || !binding.modifiers.quiet) {
      callback()
    }
  },
  updated (el, binding) {
    // a new function: listen with that one instead
    if (el._onResize && binding.value !== el._onResize.callback) {
      const { callback, options } = el._onResize
      window.removeEventListener('resize', callback, options)
      window.addEventListener('resize', binding.value, options)
      el._onResize.callback = binding.value
    }
  },
  unmounted (el) {
    if (el._onResize) {
      const { callback, options } = el._onResize
      window.removeEventListener('resize', callback, options)
      delete el._onResize
    }
  }
}

export default Resize
