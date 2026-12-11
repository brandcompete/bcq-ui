const body = document.querySelector('body')
const cssClass = 'overflow-hidden'
// the elements locking the page: nested overlays (a dialog's dropdown) lock it too, the first to close mustn't free it
let locks = 0

const ScrollLock = {
  mounted () {
    locks++
    body.classList.add(cssClass)
  },
  beforeUnmount () {
    locks = Math.max(0, locks - 1)
    if (!locks) {
      body.classList.remove(cssClass)
    }
  }
}

export default ScrollLock
