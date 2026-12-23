// where the caret of an <input> or <textarea> is on screen: browsers don't tell, so the text before it is copied into a
// hidden element styled like the field (a "mirror"), and a marker after it is measured

// what changes where the text wraps and how wide it is
const COPIED_STYLES = [
  'direction',
  'boxSizing',
  'borderTopWidth',
  'borderRightWidth',
  'borderBottomWidth',
  'borderLeftWidth',
  'borderStyle',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'fontStyle',
  'fontVariant',
  'fontWeight',
  'fontStretch',
  'fontSize',
  'fontSizeAdjust',
  'lineHeight',
  'fontFamily',
  'fontFeatureSettings',
  'fontKerning',
  'textAlign',
  'textTransform',
  'textIndent',
  'letterSpacing',
  'wordSpacing',
  'tabSize'
]

// the caret at position, relative to the field's border box: { left, top, height } in px, kept inside the field
export const getCaretOffset = (field, position) => {
  const isInput = field.nodeName === 'INPUT'
  const style = window.getComputedStyle(field)
  const mirror = document.createElement('div')
  COPIED_STYLES.forEach(property => {
    mirror.style[property] = style[property]
  })
  Object.assign(mirror.style, {
    position: 'absolute',
    top: '0',
    left: '-9999px',
    visibility: 'hidden',
    overflow: 'hidden',
    // the field's inner width without a scrollbar (clientWidth), so the text wraps where the field's does
    boxSizing: 'content-box',
    width: `${field.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)}px`,
    whiteSpace: isInput ? 'pre' : 'pre-wrap',
    overflowWrap: isInput ? 'normal' : 'break-word'
  })
  mirror.textContent = field.value.slice(0, position)
  const marker = document.createElement('span')
  // the rest of the text, so the mirror wraps like the field (a word after the caret may move to the next line), or
  // something to measure at the end
  marker.textContent = field.value.slice(position) || '.'
  mirror.appendChild(marker)
  document.body.appendChild(mirror)
  const mirrorRect = mirror.getBoundingClientRect()
  // the marker's first line box: where the caret is (its bounding box would span every line of the rest)
  const markerRect = marker.getClientRects()[0] || marker.getBoundingClientRect()
  const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2
  const offset = {
    left: markerRect.left - mirrorRect.left - field.scrollLeft,
    top: markerRect.top - mirrorRect.top - field.scrollTop,
    // a single line: the line's height, whatever the marker's text
    height: Math.min(markerRect.height || lineHeight, lineHeight)
  }
  document.body.removeChild(mirror)
  // a caret scrolled out of the field's view stays at its edge
  offset.left = Math.max(0, Math.min(offset.left, field.offsetWidth))
  offset.top = Math.max(0, Math.min(offset.top, field.offsetHeight - offset.height))
  return offset
}
