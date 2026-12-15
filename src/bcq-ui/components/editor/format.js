// the code view of <bc-editor>: the HTML indented by its block structure, and compacted again when it comes back.
// only the whitespace between block tags changes: inline content and <pre> are written as they are, so the
// rendered text is the same either way

const INDENT = '  '

// tags whose children are blocks: their children go on lines of their own, one level deeper
const CONTAINERS = ['ul', 'ol', 'blockquote', 'div']

// block tags: never inline content, so whitespace next to them doesn't render
const BLOCKS = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote', 'pre', 'div', 'hr']

const isBlock = node => node && node.nodeType === 1 && BLOCKS.includes(node.tagName.toLowerCase())

const parse = html => new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html').body

// an element's opening and closing tags, with its attributes as the browser writes them
const tags = element => {
  const shallow = element.cloneNode(false)
  const html = shallow.outerHTML
  const close = `</${element.tagName.toLowerCase()}>`
  return { open: html.endsWith(close) ? html.slice(0, -close.length) : html, close }
}

const formatNodes = (nodes, depth) => {
  const lines = []
  let inline = ''
  const flush = () => {
    if (inline.trim()) {
      lines.push(INDENT.repeat(depth) + inline.trim())
    }
    inline = ''
  }
  nodes.forEach(node => {
    if (!isBlock(node)) {
      inline += node.nodeType === 1 ? node.outerHTML : node.nodeType === 3 ? node.textContent.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/ /g, '&nbsp;') : ''
      return
    }
    flush()
    lines.push(...formatElement(node, depth))
  })
  flush()
  return lines
}

const formatElement = (element, depth) => {
  const tag = element.tagName.toLowerCase()
  const pad = INDENT.repeat(depth)
  const children = Array.from(element.childNodes)
  // containers, and list items holding a nested list: children on their own lines
  if (CONTAINERS.includes(tag) || (tag === 'li' && children.some(isBlock))) {
    const { open, close } = tags(element)
    return [pad + open, ...formatNodes(children, depth + 1), pad + close]
  }
  // paragraphs, headings, simple list items, <pre>: one line, exactly as they are
  return [pad + element.outerHTML]
}

// sanitized HTML -> indented HTML for the code view
export const formatHTML = html => {
  if (!html || typeof DOMParser === 'undefined') {
    return html || ''
  }
  return formatNodes(Array.from(parse(html).childNodes), 0).join('\n')
}

// whitespace next to blocks (the code view's indentation) removed; text inside paragraphs and <pre> kept
const compactNodes = parent => {
  Array.from(parent.childNodes).forEach(node => {
    if (node.nodeType === 1) {
      if (node.tagName.toLowerCase() !== 'pre') {
        compactNodes(node)
      }
      return
    }
    if (node.nodeType !== 3) {
      return
    }
    const previous = node.previousSibling
    const next = node.nextSibling
    const atBlockEdge = (!previous || isBlock(previous)) && (!next || isBlock(next))
    const parentIsBlock = parent.nodeName === 'BODY' || isBlock(parent)
    if (!node.textContent.trim()) {
      // whitespace only: between blocks, or at the edges of a block
      if (parentIsBlock && (atBlockEdge || isBlock(previous) || isBlock(next))) {
        node.remove()
      }
      return
    }
    // text next to a block (a list item's text before its nested list): its line break and indentation go
    if (parentIsBlock && (isBlock(next) || !next)) {
      node.textContent = node.textContent.replace(/\s*\n\s*$/, '')
    }
    if (parentIsBlock && (isBlock(previous) || !previous)) {
      node.textContent = node.textContent.replace(/^\s*\n\s*/, '')
    }
  })
}

// the code view's HTML -> the compact form the editor emits
export const compactHTML = html => {
  if (!html || typeof DOMParser === 'undefined') {
    return html || ''
  }
  const body = parse(html)
  compactNodes(body)
  return body.innerHTML
}
