/*
 * Generates lib/ai/: a reference of the library for AI coding assistants, shipped in the npm package, so it always
 * matches the installed version and works offline. Projects point their assistant at it (create-becquerel writes an
 * AGENTS.md doing that).
 *
 *   lib/ai/README.md                  setup, conventions and an index of every page (bcq-cli/templates/ai-readme.md)
 *   lib/ai/<page>.md, lib/ai/v-<directive>.md
 *                                     one file per docs page: its description, the props/events/slots/methods tables
 *                                     of each component on it, and its runnable example
 *   lib/ai/utility-css-classes.md     the utility classes that exist, read from src/bcq-ui/styles/*.css
 *   lib/ai/index.json                 the same index for tools (the bcq-ui-mcp server): per page its file, title, category,
 *                                     purpose tags (the docs sidebar filter), components/directive and summary
 *
 * Source of truth: the docs pages (public/data/pages/**.json, checked against the components by bcq:docs-check),
 * public/data/pages-md, public/examples, public/code/bcq-ui-main-js.md and src/helpers/config.js (common values).
 * Writes into lib/, so it runs at the end of npm run build:bundle (the readable pass empties lib/ first).
 * Run: npm run bcq:ai-docs
 */

const fs = require('fs')
const path = require('path')

const root = path.join(__dirname, '..')
const pkg = require(path.join(root, 'package.json'))
const outDir = path.join(root, 'lib/ai')
const siteUrl = pkg.website.replace(/\/?$/, '/')
const CATEGORIES = [
  ['content', 'Layout and content'],
  ['ui', 'UI components'],
  ['forms', 'Form elements'],
  ['directives', 'Directives'],
  ['api', 'API']
]
// the first sentence of a page's description in the index, at most this long
const INDEX_DESCRIPTION_LENGTH = 180

const ENTITIES = { '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': '\'', '&hellip;': '…' }
const decode = text => text.replace(/&(nbsp|amp|lt|gt|quot|#39|hellip);/g, entity => ENTITIES[entity])

// a site link -> an absolute URL with the trailing slash
const absolute = href => {
  if (/^https?:/.test(href)) {
    return href
  }
  const page = href.replace(/^\/|\/$/g, '')
  // pages end with a slash (the site's canonical URLs), files don't
  return `${siteUrl}${page}${page && !/\.[a-z0-9]+$/i.test(page) ? '/' : ''}`
}

// the docs' HTML (descriptions, markdown pages) -> markdown on one line
function toMarkdown (html) {
  return decode(String(html)
    .replace(/\s+v-link\b/g, '')
    .replace(/<a [^>]*href=(["'])(.*?)\1[^>]*>(.*?)<\/a>/gs, (match, quote, href, text) => `[${text.replace(/<[^>]*>/g, '')}](${absolute(href)})`)
    .replace(/<code>(.*?)<\/code>/gs, (match, code) => `\`${code.replace(/<[^>]*>/g, '')}\``)
    .replace(/<\/?(b|strong)>/g, '**')
    .replace(/<\/?(i|em)>/g, '*')
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/<[^>]*>/g, ''))
    .replace(/\s+/g, ' ')
    .trim()
}

// a table cell: one line, pipes escaped
const cell = value => toMarkdown(value === undefined || value === null ? '' : String(value)).replace(/\|/g, '\\|')

const table = (headers, rows) => rows.length
  ? [`| ${headers.join(' | ')} |`, `| ${headers.map(() => '---').join(' | ')} |`, ...rows.map(row => `| ${row.map(cell).join(' | ')} |`)].join('\n')
  : null

// a docs table key without markup: '<code>v-model:</code>value' -> 'v-model:value'
const plainKey = key => decode(String(key).replace(/<[^>]*>/g, '')).trim()

function componentSection (tag, block) {
  // a component's tag, or an API such as $emitter (its methods are called on it, not through a template ref)
  const isComponent = tag.startsWith('bc-')
  const parts = [isComponent ? `## \`<${tag}>\`` : `## \`${tag}\``]
  const props = table(['Prop', 'Type', 'Required', 'Default', 'Description'], Object.entries(block.props || {}).map(([key, row]) => [`\`${plainKey(key)}\``, row[0], row[1] ? 'yes' : '', row[2], row[3]]))
  const events = table(['Event', 'Payload', 'Description'], Object.entries(block.events || {}).map(([key, row]) => [`\`${plainKey(key)}\``, row[0], row[1]]))
  const slots = table(['Slot', 'Description'], Object.entries(block.slots || {}).map(([key, row]) => [`\`${plainKey(key)}\``, row[0]]))
  const methods = table(['Method', 'Returns', 'Description'], Object.entries(block.methods || {}).map(([key, row]) => [`\`${plainKey(key)}\``, row[0], row[1]]))
  ;[['Props', props], ['Events', events], ['Slots', slots], [isComponent ? 'Methods (through a template ref)' : 'Methods', methods]].forEach(([title, content]) => {
    if (content) {
      parts.push(`### ${title}\n\n${content}`)
    }
  })
  return parts.join('\n\n')
}

const readIfExists = file => fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null

// the markdown page as paragraphs of markdown
const pageParagraphs = (category, name) => {
  const text = readIfExists(path.join(root, 'public/data/pages-md', category, `${name}.md`))
  return text ? text.trim().split(/\n\s*\n/).map(toMarkdown).filter(Boolean) : []
}

const fileNameOf = (category, name) => category === 'directives' ? `v-${name}.md` : `${name}.md`

// the utility classes per style file: every class selector except the components' own bc-* classes
function utilityClasses (paragraphs) {
  const dir = path.join(root, 'src/bcq-ui/styles')
  const sections = fs.readdirSync(dir).filter(file => file.endsWith('.css') && file !== 'variables.css').sort().map(file => {
    const css = fs.readFileSync(path.join(dir, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    const selectors = css.match(/[^{}]+(?=\{)/g) || []
    const classes = new Set()
    selectors.forEach(selector => {
      ;(selector.match(/\.(?:[a-z0-9_-]|\\:)+/gi) || []).forEach(match => {
        const name = match.slice(1).replace(/\\:/g, ':')
        if (!name.startsWith('bc-') && !/^\d/.test(name)) {
          classes.add(name)
        }
      })
    })
    return classes.size ? `## ${file.replace('.css', '')}\n\n${Array.from(classes).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).map(name => `\`${name}\``).join(' ')}` : null
  }).filter(Boolean)
  return `# Utility CSS classes

${paragraphs.join('\n\n')}

The classes that exist in Becquerel UI ${pkg.version}, by style file. Use only these: the library is not Tailwind.
Responsive grid columns use breakpoint prefixes (\`xs:col-12 md:col-6\`). Colors and fonts are CSS variables
(\`variables.css\`). Details: ${siteUrl}content/utility-css-classes/

${sections.join('\n\n')}
`
}

function build () {
  fs.rmSync(outDir, { recursive: true, force: true })
  fs.mkdirSync(outDir, { recursive: true })
  const index = []
  const pages = []
  let componentCount = 0
  let directiveCount = 0
  let utilityParagraphs = []
  CATEGORIES.forEach(([category, title]) => {
    const dir = path.join(root, 'public/data/pages', category)
    const entries = fs.readdirSync(dir).filter(file => file.endsWith('.json')).sort().map(file => {
      const name = file.replace('.json', '')
      const page = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'))
      const pageTitle = String((page.meta || {}).pageTitle || name).replace(/\s+for Vue\s*3$/i, '')
      const blocks = Object.entries(page.documentation || {})
      const paragraphs = pageParagraphs(category, name)
      const examples = ((page.config || {}).codeFiles || []).filter(codeFile => codeFile.stackblitz)
      const fileName = fileNameOf(category, name)
      const url = `${siteUrl}${category}/${name}/`
      const tags = category === 'directives' ? [`v-${name}`] : blocks.map(([tag]) => tag)
      componentCount += ['directives', 'api'].includes(category) ? 0 : blocks.length
      directiveCount += category === 'directives' ? 1 : 0
      const parts = [`# ${pageTitle}${tags.length ? ` (${tags.map(tag => `\`${tag}\``).join(', ')})` : ''}`, `Docs: ${url}`, ...paragraphs]
      blocks.forEach(([tag, block]) => parts.push(componentSection(tag, block)))
      examples.forEach(example => {
        const code = readIfExists(path.join(root, 'public', example.uri))
        if (code) {
          parts.push(`## Example\n\nA complete single-file component (\`app.use(BcqUi)\` registered globally):\n\n\`\`\`vue\n${code.trim()}\n\`\`\``)
        }
      })
      // the utility classes page becomes the list of classes
      if (name === 'utility-css-classes') {
        utilityParagraphs = paragraphs
      } else {
        fs.writeFileSync(path.join(outDir, fileName), `${parts.join('\n\n')}\n`)
      }
      // links are noise in a one-line summary: their text only
      const summary = (paragraphs[0] || '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').split(/(?<=\.)\s/)[0]
      const shortSummary = summary.length > INDEX_DESCRIPTION_LENGTH ? `${summary.slice(0, INDEX_DESCRIPTION_LENGTH - 1).replace(/\s+\S*$/, '')}…` : summary
      pages.push({
        file: fileName,
        title: pageTitle,
        category,
        tags: (page.meta || {}).tags || [],
        components: tags,
        summary: shortSummary,
        url
      })
      return `- [${pageTitle}](${fileName})${tags.length ? ` ${tags.map(tag => `\`${tag}\``).join(', ')}` : ''}${shortSummary ? `: ${shortSummary}` : ''}`
    })
    index.push(`### ${title}\n\n${entries.join('\n')}`)
  })
  fs.writeFileSync(path.join(outDir, 'utility-css-classes.md'), utilityClasses(utilityParagraphs))
  fs.writeFileSync(path.join(outDir, 'index.json'), `${JSON.stringify({ version: pkg.version, site: siteUrl, pages }, null, 2)}\n`)

  const config = fs.readFileSync(path.join(root, 'src/helpers/config.js'), 'utf8')
  const listOf = key => {
    const match = config.match(new RegExp(`${key}: \\[([^\\]]*)\\]`))
    return match ? match[1].match(/'[^']+'/g).map(value => `\`${value.slice(1, -1)}\``).join(', ') : ''
  }
  const setup = fs.readFileSync(path.join(root, 'public/code/bcq-ui-main-js.md'), 'utf8').trim()
  const values = {
    version: pkg.version,
    site: siteUrl,
    componentCount,
    directiveCount,
    setup,
    colors: listOf('uiColors'),
    variants: listOf('uiColorVariants'),
    sizes: listOf('sizes'),
    index: index.join('\n\n')
  }
  const template = fs.readFileSync(path.join(__dirname, 'templates/ai-readme.md'), 'utf8')
  // one pass, so inserted content is never scanned for placeholders again
  fs.writeFileSync(path.join(outDir, 'README.md'), template.replace(/\{\{(\w+)\}\}/g, (match, key) => key in values ? String(values[key]) : match))
  const files = fs.readdirSync(outDir)
  const size = files.reduce((sum, file) => sum + fs.statSync(path.join(outDir, file)).size, 0)
  console.log(`✓ lib/ai: ${files.length} files, ${Math.round(size / 1024)} KB (${componentCount} components, ${directiveCount} directives)`)
}

build()
