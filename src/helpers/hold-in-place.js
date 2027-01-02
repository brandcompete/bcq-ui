// ms the heights on the page may take to settle (the carousel in bc-tabs measures its slide in the next frames)
const HOLD_TIME = 150

// keeps an element where it is on the screen while change() makes what is above it longer or shorter
export const holdInPlace = (element, change) => {
  const top = element ? element.getBoundingClientRect().top : 0
  change()
  if (!element) {
    return
  }
  const until = performance.now() + HOLD_TIME
  const hold = () => {
    if (!element.isConnected) {
      return
    }
    window.scrollBy({ top: element.getBoundingClientRect().top - top, behavior: 'instant' })
    if (performance.now() < until) {
      requestAnimationFrame(hold)
    }
  }
  requestAnimationFrame(hold)
}
