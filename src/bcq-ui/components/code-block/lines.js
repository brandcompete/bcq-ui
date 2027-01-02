// the code as lines of HTML, for <bc-code-block>

export const escapeHtml = text => String(text)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')

// Shiki returns a whole <pre><code>...</code></pre>, highlight.js and Prism only what goes inside
export const innerCode = html => {
  const match = /^\s*<pre[^>]*>\s*<code[^>]*>([\s\S]*)<\/code>\s*<\/pre>\s*$/.exec(html)
  return match ? match[1] : html
}

// an element over several lines (a block comment, a template string) is closed at the end of each line and opened again
// on the next one, so every line is valid HTML of its own
export const splitLines = html => {
  const open = []
  return html.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n').map(line => {
    const start = open.map(({ tag }) => tag).join('')
    line.replace(/<(\/?)([a-z][\w-]*)[^>]*>/gi, (tag, closing, name) => {
      if (closing) {
        open.pop()
      } else {
        open.push({ tag, name })
      }
      return tag
    })
    const end = open.map(({ name }) => `</${name}>`).reverse().join('')
    return `${start}${line}${end}`
  })
}

// 3, '2,5-7' or [2, '5-7'] as a function telling whether a line is one of them
export const lineMatcher = lines => {
  const ranges = [].concat(lines === undefined || lines === null ? [] : lines)
    .join(',')
    .split(',')
    .map(part => /^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(part))
    .filter(Boolean)
    .map(([, from, to]) => [parseInt(from, 10), parseInt(to || from, 10)])
  return line => ranges.some(([from, to]) => line >= from && line <= to)
}
