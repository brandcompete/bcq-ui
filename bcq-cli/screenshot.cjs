/*
 * Replaces a page's social-sharing thumbnail (public/images/thumbnails/<kebab-name>.png, 1200x630, the og:image size)
 * with a screenshot of its demo: the page title plus the page's first demo card, in the dark theme, on the brand background.
 * Starts the docs site (vite) and the installed Google Chrome (headless, driven over the DevTools protocol, so no
 * puppeteer dependency); CHROME_PATH overrides where Chrome is looked for. Not part of the build: run it once a demo is
 * done, or with --all after a library-wide visual change. Pages without a card keep their (random) thumbnail, or get a
 * random one (bcq-cli/thumbnail.cjs) if they have none.
 *
 * Run: npm run bcq:screenshot --<kebab-name> [--<kebab-name> ...]   (e.g. --range-slider)
 *      npm run bcq:screenshot --all              (every component and directive page in sitemap.json)
 *      (without the dashes too: npm run bcq:screenshot range-slider, npm run bcq:screenshot all)
 */

const fs = require('fs')
const os = require('os')
const path = require('path')
const { spawn } = require('child_process')
const { createCanvas, loadImage } = require('@napi-rs/canvas')
const { createThumbnail } = require('./thumbnail.cjs')

const root = path.resolve(__dirname, '..')
const thumbnailsDir = path.join(root, 'public/images/thumbnails')

// the pages that have demos; getting-started and the category pages keep their random thumbnails
const CATEGORIES = ['content', 'ui', 'forms', 'directives', 'api']
const WIDTH = 1200
const HEIGHT = 630
const BACKGROUND = '#212121'
const GREEN = 'rgb(66, 211, 146)'
const BLUE = 'rgb(95, 139, 239)'
const PADDING = 48
// the area the card is fitted into, under the title
const CARD_TOP = 176
// browser viewport: the docs site's desktop layout; tall enough that no card needs scrolling (grown when needed)
const VIEWPORT_WIDTH = 1400
const VIEWPORT_HEIGHT = 2400
const SCALE = 2
// cards are shrunk to fit, but not below this size (in CSS pixels): taller ones show their top part, faded out at the cut
const MIN_CARD_SCALE = 0.5
const FADE_HEIGHT = 80
// the tallest part of a card that can be shown (CSS pixels): only that much is captured, e.g. of the icon list
const MAX_CARD_HEIGHT = Math.ceil((HEIGHT - CARD_TOP - PADDING) / MIN_CARD_SCALE)
// a DevTools call (e.g. a screenshot) that takes longer fails the page instead of hanging the run
const CALL_TIMEOUT = 30000
// the docs site's theme key in localStorage (src/helpers/config.js)
const THEME_KEY = '__bcqui_dark__'
const NO_ANIMATIONS = '*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }'

const CHROME_PATHS = {
  darwin: [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium'
  ],
  linux: [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ],
  win32: [
    `${process.env.PROGRAMFILES}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env['PROGRAMFILES(X86)']}\\Google\\Chrome\\Application\\chrome.exe`,
    `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`
  ]
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

function findChrome () {
  const candidates = [process.env.CHROME_PATH, ...(CHROME_PATHS[process.platform] || [])].filter(Boolean)
  const found = candidates.find(file => fs.existsSync(file))
  if (!found) {
    throw new Error('Google Chrome not found; set CHROME_PATH to its executable')
  }
  return found
}

// the component/directive pages of sitemap.json, as /<category>/<kebab-name>
function demoPages () {
  return JSON.parse(fs.readFileSync(path.join(root, 'sitemap.json'), 'utf8'))
    .filter(route => {
      const parts = route.split('/').filter(Boolean)
      return parts.length === 2 && CATEGORIES.includes(parts[0])
    })
}

// starts headless Chrome and resolves with the process and the DevTools port it listens on
function launchChrome () {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bcq-screenshot-'))
  const chrome = spawn(findChrome(), [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank'
  ], { stdio: ['ignore', 'ignore', 'pipe'] })
  return new Promise((resolve, reject) => {
    let output = ''
    const timer = setTimeout(() => reject(new Error(`Chrome didn't start:\n${output}`)), 20000)
    chrome.stderr.on('data', chunk => {
      output += chunk
      const match = output.match(/DevTools listening on ws:\/\/[^:]+:(\d+)\//)
      if (match) {
        clearTimeout(timer)
        resolve({ chrome, port: match[1], userDataDir })
      }
    })
    chrome.on('error', reject)
  })
}

// a minimal DevTools protocol client for one page target
async function connect (port) {
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
  const ws = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve)
    ws.addEventListener('error', reject)
  })
  let id = 0
  const pending = new Map()
  ws.addEventListener('message', event => {
    const message = JSON.parse(event.data)
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id)
      pending.delete(message.id)
      if (message.error) {
        reject(new Error(message.error.message))
      } else {
        resolve(message.result)
      }
    }
  })
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    id += 1
    const callId = id
    const timer = setTimeout(() => {
      pending.delete(callId)
      reject(new Error(`${method} timed out`))
    }, CALL_TIMEOUT)
    pending.set(callId, {
      resolve: value => {
        clearTimeout(timer)
        resolve(value)
      },
      reject: error => {
        clearTimeout(timer)
        reject(error)
      }
    })
    ws.send(JSON.stringify({ id: callId, method, params }))
  })
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text)
    }
    return result.result.value
  }
  return { send, evaluate, close: () => ws.close() }
}

// the page's first demo card (the first card that isn't a code sample or inside another card; some pages show their
// code samples above the demo) and the page title; null without them, or when the first card is the documentation
// tables or the related pages (pages without a demo)
const MEASURE = `(() => {
  const main = document.querySelector('.bc-layout-main') || document.body
  const title = main.querySelector('h1')
  const card = [...main.querySelectorAll('.bc-card')].find(card => card.getBoundingClientRect().height > 0 && !card.closest('.code-files') && !card.parentElement.closest('.bc-card'))
  if (!card || !title || card.closest('.documentation, .ui-category-page')) {
    return null
  }
  const rect = card.getBoundingClientRect()
  return { title: title.textContent.trim(), x: rect.left + scrollX, y: rect.top + scrollY, width: rect.width, height: rect.height }
})()`

async function capture (page, baseUrl, route) {
  await page.send('Emulation.setDeviceMetricsOverride', { width: VIEWPORT_WIDTH, height: VIEWPORT_HEIGHT, deviceScaleFactor: SCALE, mobile: false })
  // reduced motion: animated demos (e.g. bc-terminal typing) show their final state in a still image
  await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  await page.send('Page.navigate', { url: `${baseUrl}${route.slice(1)}/` })
  await wait(500)
  // a route the docs site doesn't render (e.g. a component taken out for now) ends up on another page
  const landed = await page.evaluate('location.pathname').catch(() => '')
  if (landed.replace(/\/+$/, '') !== route) {
    return { skipped: `redirects to ${landed}` }
  }
  // wait for the card, then until its size stops changing (data loaded, lazy content rendered); at most ~10s
  let box = null
  let previous = ''
  for (let i = 0; i < 40; i++) {
    await wait(250)
    box = await page.evaluate(`document.readyState === 'complete' ? ${MEASURE} : null`).catch(() => null)
    const current = box ? `${Math.round(box.width)}x${Math.round(box.height)}` : ''
    if (box && current === previous && i > 6) {
      break
    }
    previous = current
  }
  if (!box) {
    return null
  }
  await page.evaluate(`document.fonts.ready.then(() => true)`)
  await page.evaluate(`(() => { const style = document.createElement('style'); style.textContent = ${JSON.stringify(NO_ANIMATIONS)}; document.head.appendChild(style); window.scrollTo(0, 0); document.activeElement?.blur() })()`)
  const height = Math.min(box.height, MAX_CARD_HEIGHT)
  if (box.y + height > VIEWPORT_HEIGHT) {
    await page.send('Emulation.setDeviceMetricsOverride', { width: VIEWPORT_WIDTH, height: Math.ceil(box.y + height + 100), deviceScaleFactor: SCALE, mobile: false })
    await wait(500)
    box = await page.evaluate(MEASURE)
  }
  await wait(300)
  const shot = await page.send('Page.captureScreenshot', { format: 'png', clip: { x: box.x, y: box.y, width: box.width, height: Math.min(box.height, MAX_CARD_HEIGHT), scale: 1 } })
  return { title: box.title, png: Buffer.from(shot.data, 'base64'), cardHeight: box.height }
}

function roundedRect (ctx, x, y, width, height, radius) {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + width, y, x + width, y + height, radius)
  ctx.arcTo(x + width, y + height, x, y + height, radius)
  ctx.arcTo(x, y + height, x, y, radius)
  ctx.arcTo(x, y, x + width, y, radius)
  ctx.closePath()
}

// the title on top, the card fitted (never enlarged) and centered in the area below it; a very tall card is cut
// (png is the card's top part, at most MAX_CARD_HEIGHT; cardHeight its full CSS height)
async function compose (title, png, cardHeight) {
  const canvas = createCanvas(WIDTH, HEIGHT)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = BACKGROUND
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
  // brand strip along the top edge
  const strip = ctx.createLinearGradient(0, 0, WIDTH, 0)
  strip.addColorStop(0, GREEN)
  strip.addColorStop(1, BLUE)
  ctx.fillStyle = strip
  ctx.fillRect(0, 0, WIDTH, 6)

  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = GREEN
  ctx.font = '600 24px "Helvetica Neue", Helvetica, Arial, sans-serif'
  ctx.fillText('Becquerel UI for Vue 3', PADDING, 66)
  ctx.fillStyle = '#ffffff'
  ctx.font = '700 60px "Helvetica Neue", Helvetica, Arial, sans-serif'
  let text = title
  while (ctx.measureText(text).width > WIDTH - PADDING * 2 && text.length > 4) {
    text = `${text.slice(0, -2).trimEnd()}…`
  }
  ctx.fillText(text, PADDING, 136)

  const image = await loadImage(png)
  const areaWidth = WIDTH - PADDING * 2
  const areaHeight = HEIGHT - CARD_TOP - PADDING
  // canvas pixels per image pixel (the image is SCALE times the CSS size)
  const scale = Math.min(Math.max(areaHeight / cardHeight, MIN_CARD_SCALE), areaWidth * SCALE / image.width, 1) / SCALE
  const width = Math.round(image.width * scale)
  const fullHeight = Math.round(cardHeight * SCALE * scale)
  const cut = fullHeight > areaHeight
  const height = Math.min(fullHeight, areaHeight)
  const x = Math.round((WIDTH - width) / 2)
  const y = CARD_TOP + Math.round((areaHeight - height) / 2)
  ctx.save()
  roundedRect(ctx, x, y, width, cut ? height + 20 : height, 10)
  ctx.clip()
  ctx.drawImage(image, 0, 0, image.width, height / scale, x, y, width, height)
  ctx.restore()
  roundedRect(ctx, x + 0.5, y + 0.5, width - 1, height - 1, 10)
  ctx.strokeStyle = 'rgba(255, 255, 255, .12)'
  ctx.lineWidth = 1
  if (cut) {
    // the cut edge has no border, it fades into the background
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, WIDTH, y + height - FADE_HEIGHT)
    ctx.clip()
    ctx.stroke()
    ctx.restore()
    const fade = ctx.createLinearGradient(0, y + height - FADE_HEIGHT, 0, y + height)
    fade.addColorStop(0, 'rgba(33, 33, 33, 0)')
    fade.addColorStop(1, BACKGROUND)
    ctx.fillStyle = fade
    ctx.fillRect(x - 1, y + height - FADE_HEIGHT, width + 2, FADE_HEIGHT + 1)
  } else {
    ctx.stroke()
  }
  return canvas.toBuffer('image/png')
}

// pages whose flag npm turns into its own one-letter shorthands (-a all, -p parseable, -f force, -l long, -g global)
const SHORTHAND_PAGES = {
  app: ['all', 'parseable'],
  flag: ['all', 'force', 'global', 'long']
}
// pages named like npm settings that take a value: given as a flag, the setting is an empty string
const VALUE_SETTING_PAGES = ['heading', 'editor']

// the page names npm passed as flags (npm run bcq:screenshot --range-slider): npm keeps flags that come before a "--"
// for itself and sets npm_config_<name>=true environment variables instead of passing them on
function namesFromNpmFlags (pageNames) {
  const env = process.env
  const flags = new Set(Object.keys(env)
    .filter(key => key.startsWith('npm_config_') && env[key] === 'true')
    .map(key => key.slice('npm_config_'.length).replace(/_/g, '-')))
  const expanded = Object.keys(SHORTHAND_PAGES).filter(page => SHORTHAND_PAGES[page].every(flag => flags.has(flag)))
  expanded.forEach(page => {
    SHORTHAND_PAGES[page].forEach(flag => flags.delete(flag))
    flags.add(page)
  })
  VALUE_SETTING_PAGES.filter(page => env[`npm_config_${page}`] === '').forEach(page => flags.add(page))
  return [...flags].filter(name => name === 'all' || pageNames.includes(name))
}

// the pages to capture: all, or page names, as flags (npm run bcq:screenshot --range-slider, see namesFromNpmFlags())
// or as plain arguments (npm run bcq:screenshot range-slider; after "--" too, with or without dashes)
function parseArgs () {
  const pages = demoPages()
  const pageNames = pages.map(route => route.split('/').pop())
  const fromNpm = namesFromNpmFlags(pageNames)
  const fromArgs = process.argv.slice(2).map(arg => arg.replace(/^--/, ''))
  const names = [...new Set([...fromNpm, ...fromArgs])]
  if (names.includes('all')) {
    // pages sharing a thumbnail (named after the last path part, e.g. /ui/tooltip and /directives/tooltip): the first wins
    const seen = new Set()
    return pages.filter(route => {
      const name = route.split('/').pop()
      return !seen.has(name) && seen.add(name)
    })
  }
  if (!names.length) {
    throw new Error('usage: npm run bcq:screenshot --<kebab-name> [--<kebab-name> ...] | --all  (or without the dashes)')
  }
  return names.map(name => {
    const route = pages.find(page => page.endsWith(`/${name}`))
    if (!route) {
      throw new Error(`"${name}" is not a component or directive page in sitemap.json`)
    }
    return route
  })
}

async function main () {
  if (typeof WebSocket === 'undefined') {
    throw new Error('this Node.js has no WebSocket; run it with node --experimental-websocket (npm run bcq:screenshot does)')
  }
  const routes = parseArgs()
  const { createServer } = await import('vite')
  const server = await createServer({ root, logLevel: 'error', server: { port: 5190, strictPort: false } })
  await server.listen()
  const baseUrl = server.resolvedUrls.local[0]
  const { chrome, port, userDataDir } = await launchChrome()
  let failed = 0
  try {
    const page = await connect(port)
    // the dark theme, stored the way the docs site stores it
    await page.send('Page.navigate', { url: baseUrl })
    await wait(1000)
    await page.evaluate(`localStorage.setItem('${THEME_KEY}', 'true')`)
    for (const route of routes) {
      const name = route.split('/').pop()
      try {
        const result = await capture(page, baseUrl, route)
        if (!result || result.skipped) {
          // no demo to show: the existing (random) thumbnail stays; a page without one gets a random one, so its og:image works
          const reason = result ? result.skipped : 'no demo card'
          if (fs.existsSync(path.join(thumbnailsDir, `${name}.png`))) {
            console.log(`- ${route}: ${reason}, thumbnail kept`)
          } else {
            console.log(`✓ ${createThumbnail(name)} (${reason}: random image)`)
          }
          continue
        }
        const file = path.join(thumbnailsDir, `${name}.png`)
        fs.writeFileSync(file, await compose(result.title, result.png, result.cardHeight))
        console.log(`✓ ${path.relative(root, file)}`)
      } catch (error) {
        failed += 1
        console.error(`✗ ${route}: ${error.message}`)
      }
    }
    page.close()
  } finally {
    chrome.kill()
    await server.close()
    fs.rmSync(userDataDir, { recursive: true, force: true })
  }
  if (failed) {
    process.exitCode = 1
  }
}

main().catch(error => {
  console.error(`✗ ${error.message}`)
  process.exitCode = 1
})
