// The lookup tools: list the components, read one component's or guide's page, search every page. The pages are the
// markdown files of lib/ai (one per docs page: description, props/events/slots/methods tables, a runnable example).
import { toKebab } from './library.js'
import { didYouMean, suggest } from './suggest.js'

// matching lines shown per search result, and their length
const SEARCH_LINES = 3
const SEARCH_LINE_LENGTH = 220
const SEARCH_RESULTS = 8

const baseName = file => file.replace(/\.md$/, '')
// other words for the guides (get_guide('theming') -> theme-builder)
const GUIDE_ALIASES = {
  $bcq: 'messages-and-dialogs',
  alert: 'messages-and-dialogs',
  bcq: 'messages-and-dialogs',
  classes: 'utility-css-classes',
  confirm: 'messages-and-dialogs',
  dark: 'theme',
  dates: 'date-and-time-helpers',
  defaults: 'global-defaults',
  dialogs: 'messages-and-dialogs',
  emitter: 'event-bus',
  install: 'setup',
  installation: 'setup',
  readme: 'setup',
  theming: 'theme-builder',
  time: 'date-and-time-helpers',
  utilities: 'utility-css-classes',
  variables: 'css-variables'
}
// the api pages document functions and app options, not components: they are guides
const isGuide = page => page.category === 'api' || !page.components.length

// what a name may be typed as: <bc-text-field>, BcTextField, bc-text-field, text-field, v-tooltip, vTooltip
function normalize (name) {
  const trimmed = String(name).trim().replace(/^<\/?|\/?>$/g, '').trim()
  if (/^v[A-Z]/.test(trimmed)) {
    return toKebab(trimmed)
  }
  return /[A-Z]/.test(trimmed) ? toKebab(trimmed) : trimmed.toLowerCase()
}

// the pages that are guides rather than components: setup and conventions (README.md), the api pages (theming,
// defaults, the event bus, $bcq, dates) and the content pages without components (colors, typography, utility classes)
export function guides (lib) {
  return [
    { file: 'README.md', title: 'Setup, conventions and the index of every page', topic: 'setup' },
    ...lib.pages.filter(isGuide).map(page => ({ ...page, topic: baseName(page.file) }))
  ]
}

export function listComponents (lib, { tag, category } = {}) {
  const allTags = [...new Set(lib.pages.flatMap(page => page.tags))].sort()
  let pages = lib.pages.filter(page => !isGuide(page))
  if (category) {
    pages = pages.filter(page => page.category === category)
  }
  if (tag) {
    pages = pages.filter(page => page.tags.includes(tag))
  }
  const lines = pages.map(page => {
    const tags = page.tags.length ? ` [${page.tags.join(', ')}]` : ''
    return `- ${page.components.join(', ')}: ${page.title} (${page.file})${tags}${page.summary ? `. ${page.summary}` : ''}`
  })
  const filters = [category && `category ${category}`, tag && `tag ${tag}`].filter(Boolean).join(', ')
  const header = `Becquerel UI ${lib.version} (from ${lib.source}): ${pages.length} pages${filters ? ` (${filters})` : ''}.`
  const tagsLine = allTags.length ? `\nPurpose tags: ${allTags.join(', ')}. Categories: content, ui, forms, directives.` : ''
  const help = '\nCall get_component with a tag name for its props, events, slots, methods and an example.'
  return `${header}${tagsLine}${help}\n\n${lines.join('\n') || 'Nothing matches these filters.'}`
}

// the page of a component, directive or guide, with a note when the name is also another kind (bc-tooltip and v-tooltip)
export function getComponent (lib, name) {
  const wanted = normalize(name)
  const candidates = wanted.startsWith('bc-') || wanted.startsWith('v-') ? [wanted] : [`bc-${wanted}`, `v-${wanted}`]
  const pages = candidates.map(tag => lib.pages.find(page => page.components.includes(tag))).filter(Boolean)
  const guide = lib.pages.find(page => baseName(page.file) === wanted || baseName(page.file) === wanted.replace(/^bc-/, ''))
  const page = pages[0] || guide
  if (!page) {
    const names = lib.pages.flatMap(item => item.components.length ? item.components : [baseName(item.file)])
    return `No component, directive or page named \`${name}\` in Becquerel UI ${lib.version}.${didYouMean(suggest(wanted, names)) || ' Call list_components or search to find it.'}`
  }
  const others = pages.slice(1).map(other => `Also: ${other.components.join(', ')} (get_component('${other.components[0]}')).`)
  return [`Becquerel UI ${lib.version} (from ${lib.source}).`, ...others, '', lib.read(page.file)].join('\n')
}

export function getGuide (lib, topic) {
  const list = guides(lib)
  if (!topic) {
    return `Guides of Becquerel UI ${lib.version} (call get_guide with a topic):\n\n${list.map(guide => `- ${guide.topic}: ${guide.title}`).join('\n')}`
  }
  const typed = String(topic).trim().toLowerCase()
  const wanted = GUIDE_ALIASES[typed] || typed
  const guide = list.find(item => item.topic === wanted) ||
    list.find(item => item.title.toLowerCase() === wanted) ||
    list.find(item => item.topic.includes(wanted) || item.title.toLowerCase().includes(wanted))
  if (!guide) {
    return `No guide \`${topic}\`.${didYouMean(suggest(wanted, [...list.map(item => item.topic), ...Object.keys(GUIDE_ALIASES)]))} Guides: ${list.map(item => item.topic).join(', ')}.`
  }
  return `Becquerel UI ${lib.version} (from ${lib.source}).\n\n${lib.read(guide.file)}`
}

// the pages containing every word of the query (else any of them), ranked by how often they appear and whether the
// title or a component name has them; each result with its first matching lines (props table rows come first)
export function search (lib, query) {
  const terms = String(query).toLowerCase().split(/[^a-z0-9:@.$-]+/).filter(term => term.length > 1)
  if (!terms.length) {
    return 'Give at least one word to search for.'
  }
  const documents = lib.files.map(file => {
    const page = lib.pages.find(item => item.file === file) || { title: baseName(file), components: [] }
    const text = lib.read(file)
    return { file, page, text, lower: text.toLowerCase() }
  })
  const score = (document, term) => {
    const count = Math.min(document.lower.split(term).length - 1, 20)
    const named = `${document.page.title} ${document.page.components.join(' ')} ${document.file}`.toLowerCase().includes(term)
    return count + (named ? 15 : 0)
  }
  const rank = requireAll => documents
    .map(document => ({ document, scores: terms.map(term => score(document, term)) }))
    .filter(({ scores }) => requireAll ? scores.every(Boolean) : scores.some(Boolean))
    .map(({ document, scores }) => ({ document, total: scores.reduce((sum, value) => sum + value, 0) }))
    .sort((a, b) => b.total - a.total)
  let results = rank(true)
  const partial = !results.length
  if (partial) {
    results = rank(false)
  }
  if (!results.length) {
    return `Nothing in Becquerel UI ${lib.version} mentions "${query}". Try other words or list_components.`
  }
  const blocks = results.slice(0, SEARCH_RESULTS).map(({ document }) => {
    const lines = document.text.split('\n').filter(line => terms.some(term => line.toLowerCase().includes(term)) && !line.startsWith('#'))
    const shown = [...lines.filter(line => line.startsWith('|')), ...lines.filter(line => !line.startsWith('|'))]
      .slice(0, SEARCH_LINES)
      .map(line => `    ${line.length > SEARCH_LINE_LENGTH ? `${line.slice(0, SEARCH_LINE_LENGTH - 1)}…` : line}`)
    const components = document.page.components.length ? ` ${document.page.components.join(', ')}` : ''
    return `- ${document.page.title} (${document.file})${components}\n${shown.join('\n')}`
  })
  const note = partial ? ' No page has every word; pages with some of them:' : ''
  return `Becquerel UI ${lib.version}: ${results.length} pages match "${query}".${note} Read one with get_component or get_guide.\n\n${blocks.join('\n')}`
}
