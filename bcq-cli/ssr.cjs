const fs = require('fs')
const path = require('path')
const { pathToFileURL } = require('url')
const { execFileSync } = require('child_process')
const chalk = require('chalk')
const { marked } = require('marked')
const { html: beautifyHtml } = require('js-beautify')

const packageJson = require('../package.json')
const HOSTNAME = packageJson.hostname
const APP_NAME = packageJson.appName
const THEME_COLOR = packageJson.themeColor
const VENDOR = packageJson.vendor
const VENDOR_URL = packageJson.vendorUrl
const DESCRIPTION = packageJson.description
const ROOT_DIR = path.join(__dirname, '..')
const SITE_URL = `${HOSTNAME.replace(/\/+$/, '')}/`
const WEBSITE_ID = `${SITE_URL}#website`
const ORGANIZATION_ID = `${SITE_URL}#organization`
const SOFTWARE_ID = `${SITE_URL}#software`
// most related pages listed on a docs page
const RELATED_PAGES_LIMIT = 8
// schema.org headlines longer than this are not shown by Google
const HEADLINE_LENGTH = 110
const REPOSITORY_URL = packageJson.repository && packageJson.repository.url ? packageJson.repository.url.replace(/^git\+/, '').replace(/\.git$/, '') : null
// the library itself, in the JSON-LD of every page (the docs pages are "about" it)
const SOFTWARE_NODE = {
  '@type': 'SoftwareSourceCode',
  '@id': SOFTWARE_ID,
  name: APP_NAME,
  description: DESCRIPTION,
  url: SITE_URL,
  codeRepository: REPOSITORY_URL,
  programmingLanguage: 'JavaScript',
  runtimePlatform: 'Vue 3',
  license: `https://opensource.org/licenses/${packageJson.license}`,
  version: packageJson.version,
  sameAs: [`https://www.npmjs.com/package/${packageJson.name}`].concat(REPOSITORY_URL ? [REPOSITORY_URL] : []),
  author: { '@id': ORGANIZATION_ID },
  publisher: { '@id': ORGANIZATION_ID }
}
const INDEX_FILE_TEMPLATE = path.join(__dirname, '../bcq-cli/ssr/index.html')
const START_YEAR = 2026
const DESCRIPTION_META_LENGTH = 158
const SPECIAL_WORDS = ['javascript', 'html', 'css', 'ui', 'svg', 'xml', 'js']
const PUBLIC_DIR = path.join(__dirname, '../public')
const JSON_FILES_DIR = path.join(__dirname, '../public/data/pages')
const MD_FILES_DIR = path.join(__dirname, '../public/data/pages-md')
const COMPONENTS_MD_DIR = path.join(__dirname, '../public/data/components-md')
const LANG_FILE = path.join(__dirname, '../src/helpers/en.js')
const CHANGELOG_LINKS_FILE = path.join(__dirname, '../src/helpers/changelog-links.js')
// pages showing another page's markdown, as in src/components/section-md
const MD_ALIASES = {
  '/getting-started/quick-start': '/getting-started'
}
// documentation table columns, as in src/components/documentation/documentation-grid.vue (the name column comes first)
const DOCUMENTATION_COLUMNS = {
  props: ['name', 'type', 'required', 'defaultValue', 'description'],
  slots: ['name', 'description'],
  events: ['event', 'returns', 'description'],
  methods: ['method', 'returns', 'description']
}
const SNAPSHOTS_DIR = path.join(__dirname, '../snapshots')
const DIST_DIR = path.join(__dirname, '../dist')
// collapse the whitespace of the snapshots (whitespace inside <pre> is always kept); when false, they are indented instead
const MINIFY_HTML = false
// js-beautify options for the readable snapshots: 2-space indent, no line wrapping, <pre> (code samples) left as is
const BEAUTIFY_OPTIONS = {
  indent_size: 2,
  indent_inner_html: true,
  wrap_line_length: 0,
  preserve_newlines: false,
  extra_liners: [],
  end_with_newline: true
}

// escapes a value inserted into HTML text or a double-quoted attribute
function escapeHtml (string) {
  return String(string)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// JSON that is safe inside <script type="application/ld+json">
function toJsonLd (value) {
  return JSON.stringify(value, null, 2).replace(/</g, '\\u003c')
}

// { 'public/...': { modified, created } } (ISO dates of the newest and oldest commit) for the docs data, from one git log;
// files without commits (new, or a shallow clone) are missing, and their pages fall back to the build date
function readGitDates () {
  try {
    const log = execFileSync('git', ['log', '--format=@%cI', '--name-only', '--', 'public/data', 'public/code'], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024
    })
    const dates = {}
    let date = null
    log.split('\n').forEach(line => {
      if (line.startsWith('@')) {
        date = line.slice(1)
      } else if (line && date) {
        // newest first: the first date seen is the last modification, the last one the creation
        dates[line] = dates[line] ? { modified: dates[line].modified, created: date } : { modified: date, created: date }
      }
    })
    return dates
  } catch (err) {
    console.warn(chalk.yellow(`! git dates unavailable, using the build date: ${err.message}`))
    return {}
  }
}

// the newest/oldest of ISO dates with different time zone offsets
function latestDate (dates) {
  return dates.reduce((latest, date) => !latest || Date.parse(date) > Date.parse(latest) ? date : latest, null)
}

function earliestDate (dates) {
  return dates.reduce((earliest, date) => !earliest || Date.parse(date) < Date.parse(earliest) ? date : earliest, null)
}

// replaces every {{key}} with its value in one pass: inserted values (e.g. code samples with {{ }}) are never re-scanned,
// unknown keys stay for a later fill
function fillTemplate (template, values) {
  return template.replace(/{{(\w+)}}/g, (match, key) => {
    return Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match
  })
}

// the docs-site UI strings (an ES module); without them, the labels fall back to their keys
function loadLang () {
  return import(pathToFileURL(LANG_FILE).href).then(module => module.default, () => ({}))
}

// v-link hrefs get a trailing slash (the canonical URLs, as src/components/section-md does), v-link itself is dropped
function fixLinks (html) {
  return String(html).replace(/<a\s[^>]*>/g, tag => {
    if (!/\sv-link(?=[\s>/])/.test(tag)) {
      return tag
    }
    return tag
      .replace(/\sv-link(?=[\s>/])/, '')
      .replace(/href=(["'])(\/[^"'#?]*?[^/"'#?])\1/, 'href=$1$2/$1')
  })
}

function renderMarkdown (md) {
  return fixLinks(marked.parse(md))
}

// the entry <script type="module"> plus its stylesheet/modulepreload <link>s, exactly as Vite wrote them into dist/index.html.
// The URLs must stay unchanged (no ?query): the lazy chunks import the entry by that exact URL.
// Works on a fresh build and on a rerun (then dist/index.html is the previous index snapshot, which has the same tags).
// Resolves with { assets, fontFaces }: fontFaces are the <style> blocks with @font-face from the end of index.html's <body>
// (the font-display override of @mdi/font, with Vite's hashed font URLs), which must stay after the stylesheet.
function readViteAssets () {
  return fs.promises.readFile(path.join(DIST_DIR, 'index.html'), 'utf8').then(html => {
    const scripts = html.match(/<script type="module"[^>]*src="\/assets\/[^"]+"[^>]*><\/script>/g) || []
    const links = html.match(/<link rel="(?:stylesheet|modulepreload)"[^>]*href="\/assets\/[^"]+"[^>]*>/g) || []
    if (scripts.length !== 1) {
      throw new Error(`expected 1 entry <script> in dist/index.html, found ${scripts.length}`)
    }
    const fontFaces = html.match(/<style>(?:(?!<\/style>)[\s\S])*@font-face[\s\S]*?<\/style>/g) || []
    return {
      assets: links.concat(scripts).join('\n'),
      fontFaces: fontFaces.join('\n')
    }
  })
}

class SSR {
  constructor (indexFileTemplate, appName, lang, gitDates, minify = true) {
    this.minify = minify
    this.lang = lang
    this.gitDates = gitDates
    this.buildDate = new Date().toISOString()
    this.sitemap = require('../sitemap.json')
    this.snapshotsDir = SNAPSHOTS_DIR
    this.indexFileTemplate = indexFileTemplate
    this.appName = appName
    this.links = this.makeLinks()
    this.pages = {}
  }

  // collapses whitespace to single spaces (keeping the spaces between inline elements), except inside <pre> (code samples)
  minifyHTML (html) {
    return html
      .split(/(<pre[\s>][\s\S]*?<\/pre>)/)
      .map((part, index) => index % 2 ? part : part.replace(/\s+/g, ' '))
      .join('')
      .trim()
  }

  label (key) {
    return this.lang[key] || key
  }

  // { item: { title, description, md, data } } for every page, read once: the category pages list their pages' titles and descriptions
  loadPages (items) {
    return Promise.all(items.map(item => {
      const isCategoryPage = item.split('/').length === 2
      const mdItem = MD_ALIASES[item] || item
      const mdFile = this.makeFileUrl(mdItem, 'md', mdItem.split('/').length === 2)
      const jsonFile = this.makeFileUrl(item, 'json', isCategoryPage)
      return Promise.all([
        fs.promises.readFile(mdFile, 'utf8'),
        fs.promises.readFile(jsonFile, 'utf8')
      ]).then(([md, json]) => {
        const data = JSON.parse(json)
        const config = data.config || {}
        const codeFiles = Array.isArray(config.codeFiles) ? config.codeFiles.filter(file => file && file.uri) : []
        this.pages[item] = {
          title: data.meta.pageTitle,
          description: this.makePageDescriptionMeta(md),
          md,
          data,
          // the files the page is rendered from (repo-relative, as git prints them), for its dates
          jsonFile: path.relative(ROOT_DIR, jsonFile),
          files: [jsonFile, mdFile]
            .concat(codeFiles.map(file => path.join(PUBLIC_DIR, file.uri)))
            .concat(config.changelogSlug ? [path.join(COMPONENTS_MD_DIR, config.changelogSlug)] : [])
            .map(file => path.relative(ROOT_DIR, file))
        }
      }, err => {
        // reported by createSnapshot() for this page
        this.pages[item] = { error: err }
      })
    }))
  }

  // the last commit of any file shown on the page (incl. the listed pages of the home/category pages) and the first commit of its JSON;
  // the build date for files without commits
  pageDates (item) {
    const page = this.pages[item]
    const files = this.childPages(item)
      .filter(child => this.pages[child] && !this.pages[child].error)
      .reduce((all, child) => all.concat(this.pages[child].files), page.files.slice())
    const modified = files.map(file => this.gitDates[file] ? this.gitDates[file].modified : this.buildDate)
    const created = this.gitDates[page.jsonFile] ? this.gitDates[page.jsonFile].created : this.buildDate
    return {
      modified: latestDate(modified),
      created: earliestDate([created])
    }
  }

  // [{ name, url, path }] from the home page to the page; empty on the home page
  breadcrumbItems (item) {
    if (item === '/index') {
      return []
    }
    const items = [{ name: this.label('home'), url: SITE_URL, path: '/' }]
    const category = `/${item.split('/')[1]}`
    if (category !== item) {
      const categoryPage = this.pages[category]
      const name = this.lang[category.slice(1)] || (categoryPage && categoryPage.title) || this.kebabToTitleCase(category.slice(1))
      items.push({ name, url: this.makeCanonical(category), path: `${category}/` })
    }
    items.push({ name: this.pages[item].title, url: this.makeCanonical(item), path: `${item}/` })
    return items
  }

  renderBreadcrumb (items) {
    if (!items.length) {
      return ''
    }
    const list = items.map((entry, index) => {
      return index === items.length - 1
        ? `<li aria-current="page">${escapeHtml(entry.name)}</li>`
        : `<li><a href="${escapeHtml(entry.path)}">${escapeHtml(entry.name)}</a></li>`
    }).join('\n')
    return `<nav class="ssr-breadcrumb" aria-label="Breadcrumb"><ol>${list}</ol></nav>`
  }

  // schema.org type of the page: the home page, the category pages (lists of pages), the sitemap, the docs pages (articles)
  pageType (item) {
    if (item === '/index' || item === '/sitemap') {
      return 'WebPage'
    }
    return item.split('/').length === 2 ? 'CollectionPage' : 'TechArticle'
  }

  makeHeadline (title) {
    return title.length <= HEADLINE_LENGTH ? title : `${title.substring(0, HEADLINE_LENGTH - 3).replace(/\s+\S*$/, '')}...`
  }

  // one @graph: the website, its publisher, the library itself (what the docs pages are about), the page and its breadcrumb
  makeJsonLd (item, { canonical, description, keywords, dates, breadcrumb }) {
    const page = this.pages[item]
    const type = this.pageType(item)
    const image = {
      '@type': 'ImageObject',
      url: `${SITE_URL}images/thumbnails/${item.split('/').pop()}.png`,
      width: 1200,
      height: 630
    }
    const webPage = {
      '@type': type,
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: page.title,
      headline: this.makeHeadline(page.title),
      description,
      keywords,
      inLanguage: 'en-US',
      image,
      datePublished: dates.created,
      dateModified: dates.modified,
      isPartOf: { '@id': WEBSITE_ID },
      publisher: { '@id': ORGANIZATION_ID }
    }
    if (type === 'TechArticle') {
      webPage.author = { '@id': ORGANIZATION_ID }
      webPage.mainEntityOfPage = canonical
      webPage.about = { '@id': SOFTWARE_ID }
    }
    const graph = [{
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      url: SITE_URL,
      name: APP_NAME,
      description: DESCRIPTION,
      inLanguage: 'en-US',
      publisher: { '@id': ORGANIZATION_ID }
    }, {
      '@type': 'Organization',
      '@id': ORGANIZATION_ID,
      name: VENDOR,
      url: VENDOR_URL
    }, SOFTWARE_NODE, webPage]
    if (breadcrumb.length) {
      webPage.breadcrumb = { '@id': `${canonical}#breadcrumb` }
      graph.push({
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: breadcrumb.map((entry, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: entry.name,
          item: entry.url
        }))
      })
    }
    if (item === '/index') {
      webPage.mainEntity = { '@id': SOFTWARE_ID }
    }
    return toJsonLd({
      '@context': 'https://schema.org',
      '@graph': graph
    })
  }

  // the pages listed on a page: the categories on the home page, a category's pages on a category page
  childPages (item) {
    if (item === '/index') {
      return this.sitemap.filter(child => child.split('/').length === 2 && child !== '/sitemap')
    }
    if (item.split('/').length === 2) {
      return this.sitemap.filter(child => child.startsWith(`${item}/`))
    }
    return []
  }

  renderChildPages (item) {
    const children = this.childPages(item).filter(child => this.pages[child] && !this.pages[child].error)
    if (!children.length) {
      return ''
    }
    const heading = item === '/index' ? this.label('documentation') : this.label(item.slice(1))
    const list = children.map(child => {
      const page = this.pages[child]
      return `<li><a href="${child}/" title="${escapeHtml(page.title)}">${escapeHtml(page.title)}</a>${page.description ? ` - ${escapeHtml(page.description)}` : ''}</li>`
    }).join('\n')
    return `<section><h2>${escapeHtml(heading)}</h2><ul>${list}</ul></section>`
  }

  // the props/slots/events/methods tables of every component documented on the page; the descriptions are trusted HTML from the repo
  renderDocumentation (documentation) {
    if (!documentation) {
      return ''
    }
    return Object.keys(documentation).map(component => {
      const tabs = documentation[component] || {}
      const tables = Object.keys(DOCUMENTATION_COLUMNS).map(tab => {
        const rows = tabs[tab] ? Object.keys(tabs[tab]) : []
        if (!rows.length) {
          return ''
        }
        const columns = DOCUMENTATION_COLUMNS[tab]
        const head = columns.map(column => `<th>${escapeHtml(this.label(column))}</th>`).join('')
        const body = rows.map(name => {
          const values = [].concat(tabs[tab][name])
          const cells = values.map((value, index) => {
            const html = fixLinks(value)
            // every column but the description holds code, as on the docs site
            return `<td>${index < values.length - 1 ? `<code>${html}</code>` : html}</td>`
          }).join('')
          const nameCell = name.includes('<') ? fixLinks(name) : `<code>${escapeHtml(name)}</code>`
          return `<tr><td>${nameCell}</td>${cells}</tr>`
        }).join('\n')
        return `<h3>${escapeHtml(this.label(tab))}</h3><div class="ssr-table"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`
      }).join('')
      if (!tables) {
        return ''
      }
      return `<section><h2>${escapeHtml(this.label('documentation'))}: <code>${component.startsWith('bc-') ? `&lt;${escapeHtml(component)} /&gt;` : escapeHtml(component)}</code></h2>${tables}</section>`
    }).join('')
  }

  // the code samples of the page's "code" tab (config.codeFiles)
  renderCodeFiles (codeFiles) {
    const files = Array.isArray(codeFiles) ? codeFiles.filter(file => file && file.uri) : []
    return Promise.all(files.map(file => {
      return fs.promises.readFile(path.join(PUBLIC_DIR, file.uri), 'utf8').then(code => {
        const codeTitles = this.lang.codeFiles || {}
        const title = codeTitles[file.title] || escapeHtml(this.kebabToTitleCase(file.title || ''))
        const language = file.language ? ` class="language-${escapeHtml(file.language)}"` : ''
        return `${title ? `<h2>${title}</h2>` : ''}<pre><code${language}>${escapeHtml(code.replace(/\s+$/, ''))}</code></pre>`
      })
    })).then(blocks => blocks.length ? `<section>${blocks.join('\n')}</section>` : '')
  }

  // page-specific content: the release notes (changelog) and the roadmap timeline
  renderExtras (config) {
    if (!config) {
      return Promise.resolve('')
    }
    const timeline = Array.isArray(config.timeline) ? config.timeline : []
    const timelineHtml = timeline.length ? `<section><h2>${escapeHtml(this.label('planned'))}</h2><ul>${timeline.map(entry => {
      const label = entry.label || {}
      const name = `<code>${escapeHtml(label.date || '')}</code>`
      const link = entry.path ? `<a href="${escapeHtml(entry.path.replace(/\/?$/, '/'))}">${name}</a>` : name
      return `<li>${link}${label.tagline ? ` (${escapeHtml(label.tagline)})` : ''}: ${escapeHtml((entry.event || {}).text || '')}</li>`
    }).join('\n')}</ul></section>` : ''
    if (!config.changelogSlug) {
      return Promise.resolve(timelineHtml)
    }
    return Promise.all([
      fs.promises.readFile(path.join(COMPONENTS_MD_DIR, config.changelogSlug), 'utf8'),
      import(pathToFileURL(CHANGELOG_LINKS_FILE).href)
    ]).then(([md, { linkComponentNames }]) => {
      // component/directive names link to their pages, as on the docs site; "[3.1.2] - 2026-11-26" -> "3.1.2 - 2026-11-26"
      const changelog = fixLinks(linkComponentNames(marked.parse(md), this.sitemap)).replace(/(<h2[^>]*>)\s*\[(\d+\.\d+\.\d+[\w.-]*)\](\s*-\s*\d{4}-\d{2}-\d{2})\s*(<\/h2>)/g, '$1$2$3$4')
      return `${timelineHtml}<section>${changelog}</section>`
    })
  }

  renderPageContent (item, page) {
    const data = page.data || {}
    return Promise.all([
      this.renderCodeFiles(data.config && data.config.codeFiles),
      this.renderExtras(data.config)
    ]).then(([codeFiles, extras]) => {
      return [
        `<section>${renderMarkdown(page.md)}</section>`,
        this.renderChildPages(item),
        extras,
        this.renderDocumentation(data.documentation),
        codeFiles,
        this.renderRelatedPages(item),
        this.renderPager(item)
      ].join('\n')
    })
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

  // the site navigation of every snapshot: the pages grouped by category (a heading linking to the category page),
  // then the pages outside the categories (e.g. the sitemap)
  makeLinks () {
    const link = item => {
      const label = escapeHtml(this.kebabToTitleCase(item.split('/').pop()))
      return `<li><a href="${item}/" title="${label}">${label}</a></li>`
    }
    const topLevel = this.sitemap.filter(item => item.split('/').length === 2)
    const categories = topLevel.filter(item => this.sitemap.some(child => child.startsWith(`${item}/`)))
    const groups = categories.map(category => {
      const label = escapeHtml(this.lang[category.slice(1)] || this.kebabToTitleCase(category.slice(1)))
      const children = this.sitemap.filter(child => child.startsWith(`${category}/`)).map(link).join('\n')
      return `<section><h3><a href="${category}/" title="${label}">${label}</a></h3><ul>${children}</ul></section>`
    })
    const others = topLevel.filter(item => !categories.includes(item))
    if (others.length) {
      groups.push(`<ul>${others.map(link).join('\n')}</ul>`)
    }
    return groups.join('\n')
  }

  // { item: [linked docs pages] } from the v-link hrefs of every page's markdown (the pages it mentions, e.g. "built on top of card")
  linkedPages () {
    if (!this.linkedPagesMap) {
      const docsPages = this.sitemap.filter(item => item.split('/').length === 3)
      this.linkedPagesMap = {}
      Object.keys(this.pages).forEach(item => {
        const page = this.pages[item]
        const hrefs = page.md ? (page.md.match(/href=["'](\/[^"'#?]*)["']/g) || []) : []
        const linked = hrefs
          .map(href => href.replace(/^href=["']/, '').replace(/["']$/, '').replace(/\/+$/, ''))
          .filter(href => href !== item && docsPages.includes(href))
        this.linkedPagesMap[item] = linked.filter((href, index) => linked.indexOf(href) === index)
      })
    }
    return this.linkedPagesMap
  }

  // a docs page's related pages: the ones its text links to, then the ones linking to it
  relatedPages (item) {
    const linked = this.linkedPages()
    const backlinks = Object.keys(linked).filter(other => other !== item && other.split('/').length === 3 && linked[other].includes(item))
    const related = (linked[item] || []).concat(backlinks)
    return related
      .filter((other, index) => related.indexOf(other) === index && this.pages[other] && !this.pages[other].error)
      .slice(0, RELATED_PAGES_LIMIT)
  }

  renderRelatedPages (item) {
    const related = item.split('/').length === 3 ? this.relatedPages(item) : []
    if (!related.length) {
      return ''
    }
    const list = related.map(other => {
      const page = this.pages[other]
      return `<li><a href="${other}/" title="${escapeHtml(page.title)}">${escapeHtml(page.title)}</a>${page.description ? ` - ${escapeHtml(page.description)}` : ''}</li>`
    }).join('\n')
    return `<section><h2>${escapeHtml(this.label('related'))}</h2><ul>${list}</ul></section>`
  }

  // links to the previous/next page of the same category (sitemap order)
  renderPager (item) {
    if (item.split('/').length !== 3) {
      return ''
    }
    const category = `/${item.split('/')[1]}`
    const siblings = this.sitemap.filter(other => other.startsWith(`${category}/`) && this.pages[other] && !this.pages[other].error)
    const index = siblings.indexOf(item)
    const link = (other, rel, text) => other ? `<a href="${other}/" rel="${rel}" title="${escapeHtml(this.pages[other].title)}">${text}</a>` : ''
    const previous = link(siblings[index - 1], 'prev', `&lsaquo; ${escapeHtml((this.pages[siblings[index - 1]] || {}).title || '')}`)
    const next = link(siblings[index + 1], 'next', `${escapeHtml((this.pages[siblings[index + 1]] || {}).title || '')} &rsaquo;`)
    if (!previous && !next) {
      return ''
    }
    return `<nav class="ssr-pager" aria-label="${escapeHtml(this.label('pagination'))}">${previous}${next}</nav>`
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
    const page = this.pages[item]
    if (page.error) {
      return Promise.reject(page.error)
    }
    return this.renderPageContent(item, page).then(pageContent => {
      const meta = page.data.meta
      const description = page.description
      const keywords = meta.keywords.join(', ')
      const canonical = this.makeCanonical(item)
      const dates = this.pageDates(item)
      const breadcrumb = this.breadcrumbItems(item)
      page.dateModified = dates.modified
      let html = fillTemplate(this.indexFileTemplate, {
        links: this.links,
        pageTitle: escapeHtml(meta.pageTitle),
        keywords: escapeHtml(keywords),
        documentTitle: escapeHtml(this.makeDocumentTitle(meta.pageTitle)),
        breadcrumb: this.renderBreadcrumb(breadcrumb),
        pageContent,
        pageDescriptionMeta: escapeHtml(description),
        jsonLd: this.makeJsonLd(item, { canonical, description, keywords, dates, breadcrumb }),
        canonical,
        thumbnail: item.split('/').pop(),
        datestring: new Date().toISOString()
      })
      html = this.minify ? this.minifyHTML(html) : beautifyHtml(html, BEAUTIFY_OPTIONS)
      return fs.promises.mkdir(dir, { recursive: true })
        .then(() => fs.promises.writeFile(`${dir}/index.html`, html))
    })
  }

  // { canonical: dateModified } of the rendered pages, for the sitemap
  lastmods () {
    return Object.keys(this.pages).reduce((lastmods, item) => {
      if (this.pages[item].dateModified) {
        lastmods[this.makeCanonical(item)] = this.pages[item].dateModified
      }
      return lastmods
    }, {})
  }

  // resolves with the number of pages that failed
  init () {
    const items = this.sitemap.map(item => [item, `${this.snapshotsDir}${item}`])
    items.push(['/index', this.snapshotsDir]) // the index page
    return this.loadPages(items.map(([item]) => item)).then(() => {
      return Promise.all(items.map(([item, dir]) => {
        return this.createSnapshot(item, dir).then(() => 0, err => {
          console.error(chalk.red(`✗ ${item}: ${err.message}`))
          return 1
        })
      }))
    }).then(results => results.reduce((sum, failed) => sum + failed, 0))
  }
}

// vite-plugin-sitemap strips trailing slashes from the routes; the sitemap has to list the canonical URLs (see makeCanonical()).
// It also sets every lastmod to the build time: they get the pages' dateModified ({ canonical: date }) instead.
function fixSitemap (lastmods) {
  const sitemapFile = path.join(DIST_DIR, 'sitemap.xml')
  return fs.promises.readFile(sitemapFile, 'utf8').then(xml => {
    xml = xml
      .replace(/(<loc>\s*)([^<\s]*[^<\s/])(\s*<\/loc>)/g, '$1$2/$3')
      .replace(/<url>[\s\S]*?<\/url>/g, block => {
        const loc = (block.match(/<loc>\s*([^<\s]+)\s*<\/loc>/) || [])[1]
        const lastmod = lastmods[loc]
        return lastmod ? block.replace(/(<lastmod>\s*)[^<\s]*(\s*<\/lastmod>)/, (match, open, close) => `${open}${lastmod}${close}`) : block
      })
    return fs.promises.writeFile(sitemapFile, xml)
  })
}

function startSsrRendering () {
  let ssr = null
  console.log(chalk.red('Starting SSR rendering...'))
  return Promise.all([
    fs.promises.readFile(INDEX_FILE_TEMPLATE, 'utf8'),
    readViteAssets(),
    loadLang()
  ]).then(([indexFileTemplate, { assets: viteAssets, fontFaces: viteFontFaces }, lang]) => {
    const currentYear = new Date().getFullYear()
    indexFileTemplate = fillTemplate(indexFileTemplate, {
      hostname: HOSTNAME,
      themeColor: THEME_COLOR,
      appName: escapeHtml(APP_NAME),
      appDescripion: escapeHtml(DESCRIPTION),
      years: START_YEAR !== currentYear ? `${START_YEAR} - ${currentYear}` : currentYear,
      copyright: `<a href="${VENDOR_URL}" target="_blank" rel="noopener" title="${escapeHtml(VENDOR)}">${escapeHtml(VENDOR)}</a>`,
      viteAssets,
      viteFontFaces
    })

    // start from an empty folder, so pages removed from sitemap.json don't keep shipping their old snapshots
    return fs.promises.rm(SNAPSHOTS_DIR, { recursive: true, force: true }).then(() => {
      ssr = new SSR(indexFileTemplate, APP_NAME, lang, readGitDates(), MINIFY_HTML)
      return ssr.init()
    })
  }).then(failed => {
    if (failed) {
      throw new Error(`${failed} snapshot(s) could not be created`)
    }
    return fs.promises.cp(SNAPSHOTS_DIR, DIST_DIR, { recursive: true })
  }).then(() => {
    return fixSitemap(ssr.lastmods())
  }).then(() => {
    console.log(chalk.green('✓ SSR rendering complete'))
  })
}

startSsrRendering().catch(err => {
  console.error(chalk.red(`✗ SSR rendering failed: ${err.message}`))
  process.exitCode = 1
})
