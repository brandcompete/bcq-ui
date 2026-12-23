// Reads what the server answers from: lib/ai (the reference for AI coding assistants) and lib/web-types.json (every
// component's props, events and slots) of the Becquerel UI installed in the project, so the answers match the version
// the app uses. Outside a project, or with a version from before these files, the copy bundled in data/ is used
// (scripts/sync.js, the library version this package was published with).
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const PACKAGE = '@martin.ivanov.brandcompete/bcq-ui'
const BUNDLED_DIR = fileURLToPath(new URL('../data', import.meta.url))
// README.md's index headings -> the docs categories (for versions without lib/ai/index.json)
const CATEGORY_TITLES = {
  'Layout and content': 'content',
  'UI components': 'ui',
  'Form elements': 'forms',
  Directives: 'directives',
  API: 'api'
}

const readJson = file => JSON.parse(readFileSync(file, 'utf8'))

// BcTextField -> bc-text-field, fontSize -> font-size
export const toKebab = name => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').toLowerCase()

// the folder of the library installed for a project: node_modules of the folder or of one above it (as Node resolves)
export function findInstalled (start) {
  let dir = resolve(start)
  while (true) {
    const candidate = join(dir, 'node_modules', PACKAGE)
    if (existsSync(join(candidate, 'package.json'))) {
      return candidate
    }
    const parent = dirname(dir)
    if (parent === dir) {
      return null
    }
    dir = parent
  }
}

// the index of lib/ai: from index.json, else parsed from README.md's "Components and directives" list
function readIndex (aiDir) {
  const indexFile = join(aiDir, 'index.json')
  if (existsSync(indexFile)) {
    return readJson(indexFile).pages
  }
  const pages = []
  let category = null
  readFileSync(join(aiDir, 'README.md'), 'utf8').split('\n').forEach(line => {
    const heading = line.match(/^### (.+)$/)
    if (heading) {
      category = CATEGORY_TITLES[heading[1].trim()] || null
      return
    }
    const entry = line.match(/^- \[([^\]]+)\]\(([^)]+)\)((?: `[^`]+`,?)*)(?::\s*(.*))?$/)
    if (entry && category) {
      pages.push({
        file: entry[2],
        title: entry[1],
        category,
        tags: [],
        components: (entry[3].match(/`[^`]+`/g) || []).map(tag => tag.slice(1, -1)),
        summary: entry[4] || ''
      })
    }
  })
  return pages
}

// web-types.json -> Map of kebab-case tag -> { props: Map, events: Map, slots: Map, description, docUrl }
function readComponents (webTypesFile) {
  const html = readJson(webTypesFile).contributions.html
  const components = new Map()
  ;(html['vue-components'] || []).forEach(component => {
    const toMap = list => new Map((list || []).map(item => [item.name, item]))
    components.set(toKebab(component.name), {
      name: component.name,
      description: component.description || '',
      docUrl: component['doc-url'] || '',
      props: toMap(component.props),
      events: toMap((component.js || {}).events),
      slots: toMap(component.slots)
    })
  })
  const directives = new Map((html['vue-directives'] || []).map(directive => [directive.name, directive]))
  return { components, directives }
}

// the library to answer from; a project (folder) or the BCQ_UI_PROJECT variable, else the current folder
export function loadLibrary (project = process.env.BCQ_UI_PROJECT || process.cwd()) {
  const installed = findInstalled(project)
  const installedVersion = installed ? readJson(join(installed, 'package.json')).version : null
  // both files or neither: the index and the props must describe the same version
  const useInstalled = installed && existsSync(join(installed, 'lib/ai/README.md')) && existsSync(join(installed, 'lib/web-types.json'))
  if (!useInstalled && !existsSync(join(BUNDLED_DIR, 'version.json'))) {
    // only in a checkout of the repository: the published package always has data/
    throw new Error(`No ${PACKAGE} with lib/ai installed in or above ${resolve(project)}, and no bundled copy (run npm run sync in bcq-ui-mcp)`)
  }
  const dir = useInstalled ? join(installed, 'lib') : BUNDLED_DIR
  const aiDir = join(dir, 'ai')
  const { components, directives } = readComponents(join(dir, 'web-types.json'))
  const bundledVersion = useInstalled ? null : readJson(join(BUNDLED_DIR, 'version.json')).version
  let source = `the installed bcq-ui ${installedVersion}`
  if (!installed) {
    source = `the bundled reference of bcq-ui ${bundledVersion} (no ${PACKAGE} installed in or above ${resolve(project)})`
  } else if (!useInstalled) {
    source = `the bundled reference of bcq-ui ${bundledVersion}: the installed ${installedVersion} has no lib/ai, so some answers may not match it`
  }
  const pages = readIndex(aiDir)
  return {
    version: useInstalled ? installedVersion : bundledVersion,
    source,
    aiDir,
    pages,
    components,
    directives,
    files: readdirSync(aiDir).filter(file => file.endsWith('.md')),
    read: file => readFileSync(join(aiDir, file), 'utf8')
  }
}
