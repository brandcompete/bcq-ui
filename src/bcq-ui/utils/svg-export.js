// exporting a rendered svg as a file of its own (<bc-chart>, <bc-sparklines>): the page's CSS classes and variables
// don't travel with it, so a clone gets every drawn element's computed style inline; png and jpeg are drawn from that
// svg on a canvas. Text uses the font names of the page; embedFonts() inlines the page's web fonts for it.

const STYLE_PROPERTIES = [
  'fill',
  'fill-opacity',
  'stroke',
  'stroke-width',
  'stroke-opacity',
  'stroke-linejoin',
  'stroke-linecap',
  'stroke-dasharray',
  'opacity',
  'paint-order',
  'stop-color',
  'stop-opacity',
  'font-family',
  'font-size',
  'font-weight',
  'filter'
]

const COLOR_PROPERTIES = ['fill', 'stroke', 'stop-color']

// colors in the forms every svg reader knows: browsers report color-mix() and the like as color(srgb ...), so these
// are painted on a pixel and read back as rgb()/rgba()
let probe = null
export const toRgb = color => {
  if (!color || /^(none|transparent|url\()/.test(color) || /^(#|rgba?\()/.test(color)) {
    return color
  }
  if (!probe) {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    probe = canvas.getContext('2d', { willReadFrequently: true })
  }
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = '#000'
  probe.fillStyle = color
  probe.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data
  return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${Math.round(a / 255 * 1000) / 1000})`
}

// attributes that only matter on the page
const PAGE_ATTRIBUTES = ['class', 'tabindex', 'role', 'aria-label', 'aria-hidden', 'aria-describedby', 'focusable']

const escapeXml = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// the svg's markup with its look inlined; transforms (e.g. a pulled-out pie slice) stay as they are drawn
export const inlineSvg = svg => {
  const clone = svg.cloneNode(true)
  const sources = [svg, ...svg.querySelectorAll('*')]
  const targets = [clone, ...clone.querySelectorAll('*')]
  sources.forEach((source, index) => {
    const target = targets[index]
    const computed = getComputedStyle(source)
    const style = STYLE_PROPERTIES
      .map(property => [property, computed.getPropertyValue(property)])
      .filter(([property, value]) => value && value !== 'none' || property === 'fill' || property === 'stroke')
      .map(([property, value]) => `${property}:${COLOR_PROPERTIES.includes(property) ? toRgb(value) : value}`)
    if (computed.transform && computed.transform !== 'none' && source !== svg) {
      style.push(`transform:${computed.transform}`, `transform-origin:${computed.transformOrigin}`, `transform-box:${computed.transformBox || 'view-box'}`)
    }
    target.setAttribute('style', style.join(';'))
    PAGE_ATTRIBUTES.forEach(attribute => target.removeAttribute(attribute))
  })
  clone.removeAttribute('style')
  return clone
}

// a standalone svg document of width x height px around the given inner markup; css goes in a style element
export const svgDocument = (width, height, inner, background, css) => {
  const fill = background && background !== 'transparent' ? `<rect width="${width}" height="${height}" fill="${escapeXml(background)}"/>` : ''
  const style = css ? `<style>${css.replace(/</g, '\\3c ')}</style>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${style}${fill}${inner}</svg>`
}

export const svgText = (x, y, text, attributes = '') => `<text x="${x}" y="${y}"${attributes ? ` ${attributes}` : ''}>${escapeXml(text)}</text>`

const readAsDataURL = blob => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.onerror = reject
  reader.readAsDataURL(blob)
})

const unquote = name => name.trim().replace(/^["']|["']$/g, '').toLowerCase()

// @font-face rules of the page for the element's font, their files inlined as data URLs (a Promise of css, '' when
// there are none): an svg drawn as an image loads nothing from outside, so the files need its text in the page's
// web fonts carry them. Stylesheets of other origins can't be read and are left out, so are fonts that fail to load
export const embedFonts = element => {
  if (typeof document === 'undefined' || !element) {
    return Promise.resolve('')
  }
  const families = getComputedStyle(element).fontFamily.split(',').map(unquote)
  const rules = []
  Array.from(document.styleSheets).forEach(sheet => {
    let list = null
    try {
      list = sheet.cssRules
    } catch (error) {
      return
    }
    Array.from(list || []).forEach(rule => {
      if (rule.type === 5 && families.includes(unquote(rule.style.getPropertyValue('font-family')))) {
        rules.push({ rule, base: sheet.href || document.baseURI })
      }
    })
  })
  const faces = rules.map(({ rule, base }) => {
    const src = rule.style.getPropertyValue('src')
    // the first woff2 or woff file, else the first one
    const urls = [...src.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)(?:\s*format\(\s*["']?([\w-]+)["']?\s*\))?/g)].map(match => ({ url: match[1], format: match[2] }))
    const pick = urls.find(entry => /woff2?/.test(entry.format || entry.url)) || urls[0]
    if (!pick) {
      return Promise.resolve('')
    }
    const url = new URL(pick.url, base).href
    return fetch(url)
      .then(response => response.ok ? response.blob() : Promise.reject(new Error(response.statusText)))
      .then(readAsDataURL)
      .then(dataUrl => {
        const descriptors = ['font-family', 'font-weight', 'font-style', 'font-stretch', 'unicode-range']
          .map(name => [name, rule.style.getPropertyValue(name)])
          .filter(([, value]) => value)
          .map(([name, value]) => `${name}:${value};`)
          .join('')
        return `@font-face{${descriptors}src:url(${dataUrl})${pick.format ? ` format("${pick.format}")` : ''};}`
      })
      .catch(() => '')
  })
  return Promise.all(faces).then(list => list.join(''))
}

// a theme or CSS color as the browser draws it (theme names through their solid variable, read on an element)
export const resolveColor = (element, color) => {
  if (!color || color === 'transparent') {
    return color
  }
  const isCssColor = typeof CSS !== 'undefined' && CSS.supports ? CSS.supports('color', color) : true
  if (isCssColor) {
    return toRgb(color)
  }
  const dark = element.closest && element.closest('.bc-app-theme-dark')
  return toRgb(getComputedStyle(element).getPropertyValue(`--bg-${color}-solid${dark ? '-dark' : ''}`).trim()) || color
}

// png or jpeg of an svg document: scale times its size, a background under jpeg (it has no transparency)
const toCanvas = (markup, width, height, scale, background) => new Promise((resolve, reject) => {
  const image = new Image()
  image.onload = () => {
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    const context = canvas.getContext('2d')
    if (background && background !== 'transparent') {
      context.fillStyle = background
      context.fillRect(0, 0, canvas.width, canvas.height)
    }
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    resolve(canvas)
  }
  image.onerror = () => reject(new Error('The svg could not be drawn'))
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`
})

const MIME_TYPES = {
  svg: 'image/svg+xml',
  png: 'image/png',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg'
}

// the export as a Blob: svg, png or jpeg
export const exportBlob = ({ markup, width, height, format = 'png', scale = 2, background }) => {
  const type = MIME_TYPES[format] || MIME_TYPES.png
  if (type === MIME_TYPES.svg) {
    return Promise.resolve(new Blob([markup], { type }))
  }
  const fill = type === MIME_TYPES.jpeg ? (background && background !== 'transparent' ? background : '#fff') : background
  return toCanvas(markup, width, height, scale, fill).then(canvas => new Promise(resolve => canvas.toBlob(resolve, type, 0.92)))
}

export const exportDataURL = options => {
  if ((options.format || 'png') === 'svg') {
    return Promise.resolve(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(options.markup)}`)
  }
  return exportBlob(options).then(blob => new Promise(resolve => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.readAsDataURL(blob)
  }))
}

// saves a Blob through a temporary link
export const saveBlob = (blob, fileName) => {
  if (!blob) {
    return
  }
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
