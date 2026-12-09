// the options (root, rootMargin, scrollMargin, threshold) and the onIntersect callback come in the directive's value
const Intersect = {
  mounted (element, binding) {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return
    }
    const value = binding.value || {}
    const options = {
      root: value.root || null,
      rootMargin: value.rootMargin || '0px',
      scrollMargin: value.scrollMargin || '0px',
      // 0 is a valid threshold
      threshold: value.threshold !== undefined ? value.threshold : 1.0
    }
    const watcher = new IntersectionObserver((entries, observer) => {
      const isIntersecting = entries.some(entry => entry.isIntersecting)
      // the latest callback (updated() keeps it current)
      const current = element._bcIntersect && element._bcIntersect.value
      if (current && current.onIntersect) {
        current.onIntersect({
          entries,
          observer,
          isIntersecting,
          element
        })
      }
    }, options)
    element._bcIntersect = {
      watcher,
      value
    }
    watcher.observe(element)
  },
  updated (element, binding) {
    if (element._bcIntersect) {
      element._bcIntersect.value = binding.value || {}
    }
  },
  unmounted (element) {
    if (element._bcIntersect) {
      element._bcIntersect.watcher.disconnect()
      delete element._bcIntersect
    }
  }
}

export default Intersect
