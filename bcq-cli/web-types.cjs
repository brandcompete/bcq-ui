/*
 * Generates lib/web-types.json: the JetBrains web-types file (https://github.com/JetBrains/web-types), referenced
 * by the "web-types" field of package.json. WebStorm, PhpStorm and IntelliJ read it to autocomplete the globally
 * registered <bc-*> components (props, events, slots) and v-* directives, and to show their docs on hover.
 * Their classic Vue support can't see components registered by app.use(BcqUi), and only reads the TypeScript
 * declarations (bcq-ui-components.d.ts) when the Vue Language Server is used, which is not the default in JS projects.
 *
 * Source of truth:
 *   - each installed component's .vue file (see component-meta.cjs): props with types, required and defaults, events, slots
 *   - the docs tables in public/data/pages/**.json: the descriptions of props, events and slots
 *   - public/data/pages-md: the first paragraph of a component's/directive's page as its description
 *   - src/bcq-ui/components/bcq-ui.js: the registered directives
 *
 * Writes into lib/, so it runs at the end of npm run build:bundle (the readable pass empties lib/ first).
 * Run: npm run bcq:web-types
 */

const fs = require('fs')
const path = require('path')
const { root, componentsDir, camelize, installedComponents, kebabize, readComponent, readDocs } = require('./component-meta.cjs')

const pkg = require(path.join(root, 'package.json'))
const outFile = path.join(root, 'lib/web-types.json')
const siteUrl = pkg.website.replace(/\/?$/, '/')
// the shipped sources export every component by name (export { default as BcApp } from './app'); web-types sources are
// relative to the package root. JetBrains IDEs ignore library components without a source
const sourceModule = `./${path.relative(root, path.join(componentsDir, 'index.js')).split(path.sep).join('/')}`

const TYPE_MAP = {
  String: 'string',
  Number: 'number',
  Boolean: 'boolean',
  Array: 'any[]',
  Object: 'Record<string, any>',
  Function: '(...args: any[]) => any',
  Date: 'Date',
  Symbol: 'symbol'
}

// site-relative links (<a href="/ui/icon" v-link>) -> absolute URLs with the trailing slash, so they work in the IDE
function absoluteLinks (html) {
  return String(html)
    .replace(/\s+v-link\b/g, '')
    .replace(/href=(["'])\/([^"']*?)\/?\1/g, (_, quote, page) => `href=${quote}${siteUrl}${page}${page ? '/' : ''}${quote}`)
}

// the first paragraph of a page's markdown, as one line of HTML
function pageDescription (page) {
  const file = path.join(root, 'public/data/pages-md', `${page}.md`)
  if (!fs.existsSync(file)) {
    return undefined
  }
  const paragraph = fs.readFileSync(file, 'utf8').trim().split(/\n\s*\n/)[0]
  return absoluteLinks(paragraph.replace(/\s*\n\s*/g, ' ').trim())
}

// public/data/pages/ui/btn.json -> 'ui/btn'
const pageOf = docsFile => docsFile.replace(/^public\/data\/pages\//, '').replace(/\.json$/, '')

// a docs table key without markup: '<code>v-model:</code>step' -> 'step'
const docsName = key => String(key).replace(/<[^>]*>/g, '').replace(/^v-model:/, '').trim()

function propEntries (component, block) {
  const docsRows = Object.keys(block.props || {}).reduce((rows, key) => {
    rows[camelize(docsName(key))] = block.props[key]
    return rows
  }, {})
  return Object.keys(component.props).sort().map(name => {
    const prop = component.props[name]
    const types = prop.types.map(type => TYPE_MAP[type] || 'any')
    const row = docsRows[name]
    const entry = { name: kebabize(name) }
    if (types.length) {
      entry.type = types.length === 1 ? types[0] : types
    }
    if (prop.required) {
      entry.required = true
    }
    if (!['undefined', 'function', '?'].includes(prop.default.display)) {
      entry.default = prop.default.display
    }
    if (row && row[3]) {
      entry.description = absoluteLinks(row[3])
    }
    return entry
  })
}

function eventEntries (component, block) {
  const docsEvents = Object.keys(block.events || {}).reduce((events, key) => {
    events[key.split(':').map(camelize).join(':')] = block.events[key]
    return events
  }, {})
  return component.events.map(name => {
    const row = docsEvents[name.split(':').map(camelize).join(':')]
    const entry = { name }
    if (row && row[1]) {
      entry.description = absoluteLinks(row[1])
    }
    return entry
  })
}

function slotEntries (component, block) {
  return component.slots.filter(name => name !== '[dynamic]').map(name => {
    const row = (block.slots || {})[name]
    const entry = { name }
    if (row && row[0]) {
      entry.description = absoluteLinks(row[0])
    }
    return entry
  })
}

function componentEntry (component, exportName, docs) {
  const docsEntry = (docs[component.tag] || [])[0]
  const block = docsEntry ? docsEntry.block : {}
  const page = docsEntry && pageOf(docsEntry.file.split(path.sep).join('/'))
  const entry = { name: component.name, source: { module: sourceModule, symbol: exportName } }
  const description = page && pageDescription(page)
  if (description) {
    entry.description = description
  }
  if (page) {
    entry['doc-url'] = `${siteUrl}${page}/`
  }
  const props = propEntries(component, block)
  const events = eventEntries(component, block)
  const slots = slotEntries(component, block)
  if (props.length) {
    entry.props = props
  }
  if (events.length) {
    entry.js = { events }
  }
  if (slots.length) {
    entry.slots = slots
  }
  return entry
}

// the directives registered in bcq-ui.js: Vue.directive('ripple', Ripple)
function directiveEntries () {
  const code = fs.readFileSync(path.join(root, 'src/bcq-ui/components/bcq-ui.js'), 'utf8')
  return Array.from(code.matchAll(/\.directive\(\s*['"]([^'"]+)['"]/g), match => match[1]).sort().map(name => {
    const page = `directives/${name}`
    const entry = { name }
    const description = pageDescription(page)
    if (description) {
      entry.description = description
    }
    if (fs.existsSync(path.join(root, 'public/data/pages', `${page}.json`))) {
      entry['doc-url'] = `${siteUrl}${page}/`
    }
    return entry
  })
}

const docs = readDocs()
const components = installedComponents()
  .map(c => ({ component: readComponent(c.vueFile), exportName: c.exportName }))
  .sort((a, b) => a.component.name.localeCompare(b.component.name))
  .map(({ component, exportName }) => componentEntry(component, exportName, docs))
const directives = directiveEntries()

const webTypes = {
  $schema: 'http://json.schemastore.org/web-types',
  framework: 'vue',
  name: pkg.name,
  version: pkg.version,
  'js-types-syntax': 'typescript',
  'description-markup': 'html',
  contributions: {
    html: {
      'vue-components': components,
      'vue-directives': directives
    }
  }
}

fs.mkdirSync(path.dirname(outFile), { recursive: true })
fs.writeFileSync(outFile, `${JSON.stringify(webTypes, null, 2)}\n`)
console.log(`✓ ${path.relative(root, outFile)}: ${components.length} components, ${components.reduce((n, c) => n + (c.props || []).length, 0)} props, ${directives.length} directives`)
