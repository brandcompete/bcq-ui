// an allowlist sanitizer for <bc-editor>: pasted, inserted and emitted HTML keeps only what the toolbar can produce

// tags kept with their allowed attributes; other tags are unwrapped (their content stays)
const ALLOWED_TAGS = {
  a: ['href', 'target', 'rel', 'title'],
  b: [],
  blockquote: [],
  br: [],
  code: [],
  del: [],
  div: [],
  em: [],
  h1: [],
  h2: [],
  h3: [],
  h4: [],
  h5: [],
  h6: [],
  hr: [],
  i: [],
  img: ['src', 'alt', 'title', 'width', 'height'],
  li: [],
  ol: [],
  p: [],
  pre: [],
  s: [],
  span: [],
  strike: [],
  strong: [],
  sub: [],
  sup: [],
  u: [],
  ul: []
}

// tags removed with their content
const DROPPED_TAGS = ['script', 'style', 'iframe', 'object', 'embed', 'template', 'noscript', 'form', 'input', 'button', 'select', 'textarea', 'link', 'meta', 'title', 'svg', 'math']

// inline styles the commands write (colors, fonts and sizes, line heights, alignment, indentation)
const ALLOWED_STYLES = ['color', 'background-color', 'font-family', 'font-size', 'line-height', 'text-align', 'margin-left', 'padding-left', 'font-weight', 'font-style', 'text-decoration', 'text-decoration-line']

// links: web, mail and phone addresses, relative paths and anchors; never javascript: or other schemes
const SAFE_HREF = /^(https?:|mailto:|tel:|\/|\.|#|\?)/i
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i
// images: web addresses, relative paths and image data URLs
const SAFE_SRC = /^(https?:|\/|\.|data:image\/(png|jpe?g|gif|webp|avif|bmp);)/i

export const isSafeUrl = (url, image = false) => {
  const value = String(url || '').trim()
  if (!value) {
    return false
  }
  if (image) {
    return SAFE_SRC.test(value) || !HAS_SCHEME.test(value)
  }
  return SAFE_HREF.test(value) || !HAS_SCHEME.test(value)
}

const cleanStyle = style => {
  return style.split(';').map(rule => {
    const index = rule.indexOf(':')
    if (index < 0) {
      return null
    }
    const name = rule.slice(0, index).trim().toLowerCase()
    const value = rule.slice(index + 1).trim()
    // no url(), expression() or similar inside the allowed properties
    if (!ALLOWED_STYLES.includes(name) || !value || /[()]/.test(value.replace(/rgba?\([^)]*\)|hsla?\([^)]*\)/g, ''))) {
      return null
    }
    return `${name}: ${value}`
  }).filter(rule => rule).join('; ')
}

const cleanElement = element => {
  const tag = element.tagName.toLowerCase()
  const allowed = ALLOWED_TAGS[tag]
  Array.from(element.attributes).forEach(attribute => {
    const name = attribute.name.toLowerCase()
    if (name === 'style') {
      const style = cleanStyle(attribute.value)
      if (style) {
        element.setAttribute('style', style)
      } else {
        element.removeAttribute('style')
      }
      return
    }
    if (!allowed.includes(name)) {
      element.removeAttribute(attribute.name)
      return
    }
    if (name === 'href' && !isSafeUrl(attribute.value)) {
      element.removeAttribute(attribute.name)
    }
    if (name === 'src' && !isSafeUrl(attribute.value, true)) {
      element.removeAttribute(attribute.name)
    }
  })
  // a new window never gets access to this one
  if (tag === 'a' && element.getAttribute('target') === '_blank') {
    element.setAttribute('rel', 'noopener noreferrer')
  }
}

const cleanChildren = parent => {
  Array.from(parent.childNodes).forEach(node => {
    if (node.nodeType === 3) {
      return
    }
    if (node.nodeType !== 1) {
      // comments, processing instructions
      node.remove()
      return
    }
    const tag = node.tagName.toLowerCase()
    if (DROPPED_TAGS.includes(tag)) {
      node.remove()
      return
    }
    cleanChildren(node)
    if (!ALLOWED_TAGS[tag]) {
      node.replaceWith(...Array.from(node.childNodes))
      return
    }
    if (tag === 'img' && !node.getAttribute('src')) {
      node.remove()
      return
    }
    cleanElement(node)
  })
}

// HTML string -> sanitized HTML string (parsed in an inert document: nothing loads or runs)
export const sanitizeHTML = html => {
  if (!html || typeof DOMParser === 'undefined') {
    return ''
  }
  const body = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html').body
  cleanChildren(body)
  return body.innerHTML
}

// plain text -> paragraphs, for pasting text and the text output
export const textToHTML = text => {
  const escape = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return String(text || '').split(/\r?\n\r?\n/).map(block => `<p>${escape(block).replace(/\r?\n/g, '<br>')}</p>`).join('')
}
