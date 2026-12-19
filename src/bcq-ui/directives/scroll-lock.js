const body = document.querySelector('body')
const cssClass = 'overflow-hidden'
// the elements locking the page: nested overlays (a dialog's dropdown) lock it too, the first to close mustn't free it
let locks = 0
// the elements still holding a lock (one released early by releaseScrollLock() isn't released again on unmounting)
const locked = new WeakSet()

// frees the page as soon as an overlay starts closing: its leave transition keeps the element (and the directive)
// mounted until it ends, and the page would stay locked meanwhile; call it from the transition's before-leave hook
export function releaseScrollLock (element) {
  if (!locked.has(element)) {
    return
  }
  locked.delete(element)
  locks = Math.max(0, locks - 1)
  if (!locks) {
    body.classList.remove(cssClass)
  }
}

const ScrollLock = {
  mounted (element) {
    locked.add(element)
    locks++
    body.classList.add(cssClass)
  },
  beforeUnmount (element) {
    releaseScrollLock(element)
  }
}

export default ScrollLock
