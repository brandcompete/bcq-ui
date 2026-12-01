const fs = require('fs')
const path = require('path')
const chalk = require('chalk')

const packageJson = require('../package.json')
const HOSTNAME = packageJson.hostname
const APP_NAME = packageJson.appName
const THEME_COLOR = packageJson.themeColor
const VENDOR = packageJson.vendor
const VENDOR_URL = packageJson.vendorUrl
const DESCRIPTION = packageJson.description
const INDEX_FILE_TEMPLATE = path.join(__dirname, '../bcq-cli/ssr/index.html')
const START_YEAR = 2026
const DESCRIPTION_META_LENGTH = 158
const SPECIAL_WORDS = ['javascript', 'html', 'css', 'ui', 'svg', 'xml', 'js']
const JSON_FILES_DIR = path.join(__dirname, '../public/data/pages')
const MD_FILES_DIR = path.join(__dirname, '../public/data/pages-md')
const SNAPSHOTS_DIR = path.join(__dirname, '../snapshots')
const DIST_DIR = path.join(__dirname, '../dist')

// escapes a value inserted into HTML text or a double-quoted attribute
function escapeHtml (string) {
  return String(string)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// a JSON string literal (quotes included) that is safe inside <script type="application/ld+json">
function toJsonString (string) {
  return JSON.stringify(String(string)).replace(/</g, '\\u003c')
}

// replaces every {{key}} with its value; values are inserted literally (no special $ patterns of String.replace)
function fillTemplate (template, values) {
  return Object.keys(values).reduce((html, key) => {
    return html.replace(new RegExp(`{{${key}}}`, 'g'), () => values[key])
  }, template)
}

// the entry <script type="module"> plus its stylesheet/modulepreload <link>s, exactly as Vite wrote them into dist/index.html.
// The URLs must stay unchanged (no ?query): the lazy chunks import the entry by that exact URL.
// Works on a fresh build and on a rerun (then dist/index.html is the previous index snapshot, which has the same tags).
function readViteAssets () {
  return fs.promises.readFile(path.join(DIST_DIR, 'index.html'), 'utf8').then(html => {
    const scripts = html.match(/<script type="module"[^>]*src="\/assets\/[^"]+"[^>]*><\/script>/g) || []
    const links = html.match(/<link rel="(?:stylesheet|modulepreload)"[^>]*href="\/assets\/[^"]+"[^>]*>/g) || []
    if (scripts.length !== 1) {
      throw new Error(`expected 1 entry <script> in dist/index.html, found ${scripts.length}`)
    }
    return links.concat(scripts).join('\n')
  })
}

class SSR {
  constructor (indexFileTemplate, appName, minify = true) {
    this.minify = minify
    this.sitemap = require('../sitemap.json')
    this.snapshotsDir = SNAPSHOTS_DIR
    this.indexFileTemplate = indexFileTemplate
    this.appName = appName
    this.links = this.makeLinks()
  }

  minifyHTML (html) {
    return html
      .replace(/>\s+</g, '><')
      .replace(/\s{2,}/g, ' ')
      .trim()
  }

  kebabToTitleCase (str) {
    if (!str) {
      return ''
    }
    return str
      .split('-')
      .map(word => {
        const lower = word.toLowerCase()
        if (SPECIAL_WORDS.includes(lower)) {
          return lower.toUpperCase()
        }
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      })
      .join(' ')
  }

  // plain text from the docs markdown/HTML: tags removed, entities decoded, all whitespace (incl. newlines) collapsed to single spaces
  stripHtml (input) {
    return input
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, '\'')
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim()
  }

  makeLinks () {
    return this.sitemap.map(item => {
      const label = escapeHtml(this.kebabToTitleCase(item.split('/').pop()))
      return `<li><a href="${item}/" title="${label}">${label}</a></li>`
    }).join('\n')
  }

  makeDocumentTitle (pageTitle) {
    if (pageTitle === this.appName) {
      return this.appName
    }
    return `${pageTitle} | ${this.appName}`
  }

  makeFileUrl (item, type, category) {
    const dir = type === 'json' ? JSON_FILES_DIR : MD_FILES_DIR
    return category ? `${dir}/${item.split('/').pop()}.${type}` : `${dir}${item}.${type}`
  }

  // plain-text description, cut at a word boundary; "..." only when it was actually shortened
  makePageDescriptionMeta (md) {
    const text = this.stripHtml(md)
    if (text.length <= DESCRIPTION_META_LENGTH) {
      return text
    }
    const cut = text.substring(0, DESCRIPTION_META_LENGTH)
    const lastSpace = cut.lastIndexOf(' ')
    return `${(lastSpace > 0 ? cut.substring(0, lastSpace) : cut).replace(/[\s.,;:!?-]+$/, '')}...`
  }

  // canonical URLs end with a slash: nginx serves the snapshot folders as /<path>/ and redirects /<path> there
  makeCanonical (item) {
    return `${HOSTNAME.replace(/\/+$/, '')}${item.replace(/\/index$/, '')}/`
  }

  createSnapshot (item, dir) {
    const isCategoryPage = item.split('/').length === 2
    const dataFile = this.makeFileUrl(item, 'json', isCategoryPage)
    const mdFile = this.makeFileUrl(item, 'md', isCategoryPage)

    return Promise.all([
      fs.promises.readFile(mdFile, 'utf8'),
      fs.promises.readFile(dataFile, 'utf8')
    ]).then(([md, data]) => {
      const meta = JSON.parse(data).meta
      const description = this.makePageDescriptionMeta(md)
      const keywords = meta.keywords.join(', ')
      const canonical = this.makeCanonical(item)
      let html = fillTemplate(this.indexFileTemplate, {
        links: this.links,
        pageTitle: escapeHtml(meta.pageTitle),
        pageTitleJson: toJsonString(meta.pageTitle),
        keywords: escapeHtml(keywords),
        keywordsJson: toJsonString(keywords),
        documentTitle: escapeHtml(this.makeDocumentTitle(meta.pageTitle)),
        pageDescription: md,
        pageDescriptionMeta: escapeHtml(description),
        pageDescriptionJson: toJsonString(description),
        canonical,
        thumbnail: item.split('/').pop(),
        datestring: new Date().toISOString()
      })
      if (this.minify) {
        html = this.minifyHTML(html)
      }
      return fs.promises.mkdir(dir, { recursive: true })
        .then(() => fs.promises.writeFile(`${dir}/index.html`, html))
    })
  }

  // resolves with the number of pages that failed
  init () {
    const items = this.sitemap.map(item => [item, `${this.snapshotsDir}${item}`])
    items.push(['/index', this.snapshotsDir]) // the index page
    return Promise.all(items.map(([item, dir]) => {
      return this.createSnapshot(item, dir).then(() => 0, err => {
        console.error(chalk.red(`✗ ${item}: ${err.message}`))
        return 1
      })
    })).then(results => results.reduce((sum, failed) => sum + failed, 0))
  }
}

// vite-plugin-sitemap strips trailing slashes from the routes; the sitemap has to list the canonical URLs (see makeCanonical())
function addSitemapTrailingSlashes () {
  const sitemapFile = path.join(DIST_DIR, 'sitemap.xml')
  return fs.promises.readFile(sitemapFile, 'utf8').then(xml => {
    xml = xml.replace(/(<loc>\s*)([^<\s]*[^<\s/])(\s*<\/loc>)/g, '$1$2/$3')
    return fs.promises.writeFile(sitemapFile, xml)
  })
}

function startSsrRendering () {
  console.log(chalk.red('Starting SSR rendering...'))
  return Promise.all([
    fs.promises.readFile(INDEX_FILE_TEMPLATE, 'utf8'),
    readViteAssets()
  ]).then(([indexFileTemplate, viteAssets]) => {
    const date = new Date()
    const currentYear = date.getFullYear()
    indexFileTemplate = fillTemplate(indexFileTemplate, {
      date: date.toISOString().slice(0, 10),
      hostname: HOSTNAME,
      vendor: escapeHtml(VENDOR),
      vendorJson: toJsonString(VENDOR),
      vendorUrlJson: toJsonString(VENDOR_URL),
      themeColor: THEME_COLOR,
      appName: escapeHtml(APP_NAME),
      appNameJson: toJsonString(APP_NAME),
      appDescripion: escapeHtml(DESCRIPTION),
      years: START_YEAR !== currentYear ? `${START_YEAR} - ${currentYear}` : currentYear,
      copyright: `<a href="${VENDOR_URL}" target="_blank" rel="noopener" title="${escapeHtml(VENDOR)}">${escapeHtml(VENDOR)}</a>`,
      viteAssets
    })

    // start from an empty folder, so pages removed from sitemap.json don't keep shipping their old snapshots
    return fs.promises.rm(SNAPSHOTS_DIR, { recursive: true, force: true }).then(() => {
      const ssr = new SSR(indexFileTemplate, APP_NAME, true)
      return ssr.init()
    })
  }).then(failed => {
    if (failed) {
      throw new Error(`${failed} snapshot(s) could not be created`)
    }
    return fs.promises.cp(SNAPSHOTS_DIR, DIST_DIR, { recursive: true })
  }).then(() => {
    return addSitemapTrailingSlashes()
  }).then(() => {
    console.log(chalk.green('✓ SSR rendering complete'))
  })
}

startSsrRendering().catch(err => {
  console.error(chalk.red(`✗ SSR rendering failed: ${err.message}`))
  process.exitCode = 1
})
