// writes text to the clipboard: the Clipboard API where there is one (https, localhost), else a selected textarea and
// execCommand('copy') (deprecated, but the only way on plain http); rejects when the browser refuses both.
// container: where the textarea goes for the fallback, inside an open dialog so its focus trap doesn't interfere
export function copyText (text, container) {
  const clipboard = typeof navigator !== 'undefined' && window.isSecureContext ? navigator.clipboard : null
  if (clipboard && clipboard.writeText) {
    return clipboard.writeText(text).catch(() => fallbackCopy(text, container))
  }
  return Promise.resolve().then(() => fallbackCopy(text, container))
}

function fallbackCopy (text, container = document.body) {
  const active = document.activeElement
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.setAttribute('aria-hidden', 'true')
  // fixed in the corner: focusing it must not scroll the page
  textarea.style.cssText = 'position: fixed; top: 0; left: 0; width: 1px; height: 1px; opacity: 0; pointer-events: none;'
  container.appendChild(textarea)
  textarea.select()
  let copied = false
  try {
    copied = document.execCommand('copy')
  } catch (error) {
    copied = false
  }
  textarea.remove()
  if (active && active.focus) {
    active.focus({ preventScroll: true })
  }
  if (!copied) {
    throw new Error('The browser refused to copy to the clipboard')
  }
}
