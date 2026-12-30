#!/usr/bin/env node
// bcq-ui-mcp: an MCP server (stdio) that answers AI coding assistants' questions about Becquerel UI from the version
// installed in the project (lib/ai and lib/web-types.json of node_modules/@martin.ivanov.brandcompete/bcq-ui), and
// checks the templates they write.
// Usage: npx -y @martin.ivanov.brandcompete/bcq-ui-mcp [--project <folder>]
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { findInstalled, loadLibrary } from './src/library.js'
import { getComponent, getGuide, listComponents, search } from './src/docs.js'
import { checkTemplate } from './src/check-template.js'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))
const { values: options } = parseArgs({
  options: {
    project: { type: 'string' },
    version: { type: 'boolean' },
    help: { type: 'boolean' }
  }
})

if (options.version) {
  console.log(pkg.version)
  process.exit(0)
}
if (options.help) {
  console.log(`bcq-ui-mcp ${pkg.version}: MCP server (stdio) for Becquerel UI.

  --project <folder>  the app whose installed bcq-ui to answer from (default: the current folder; also BCQ_UI_PROJECT)

Configure it in your AI coding assistant, e.g. Claude Code:
  claude mcp add bcq-ui -- npx -y ${pkg.name}`)
  process.exit(0)
}

// read on the first call, so the server starts at once; again when the installed version changes (an update while the
// assistant runs)
let library = null
let loadedKey = null
function lib () {
  const project = options.project || process.env.BCQ_UI_PROJECT || process.cwd()
  const installed = findInstalled(project)
  const key = installed ? `${installed}@${JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8')).version}` : 'bundled'
  if (key !== loadedKey) {
    library = loadLibrary(project)
    loadedKey = key
  }
  return library
}

const text = value => ({ content: [{ type: 'text', text: value }] })

const server = new McpServer({ name: 'bcq-ui', version: pkg.version }, {
  instructions: 'Becquerel UI (@martin.ivanov.brandcompete/bcq-ui) is a Vue 3 component library: <bc-*> components, ' +
    'v-* directives and its own utility CSS classes (not Tailwind). The answers come from the version installed in the ' +
    'project. Before using a component, read it with get_component (props, events, slots, an example); use ' +
    'get_guide(\'setup\') for setup and conventions. After writing or changing a template with bc-* components, run ' +
    'check_template on it and fix what it reports: the components bind v-model:<prop>, never the plain v-model.'
})

server.registerTool('list_components', {
  title: 'List Becquerel UI components',
  description: 'Lists the components and directives of the installed Becquerel UI with a one-line summary each, ' +
    'optionally filtered by purpose tag (e.g. inputs, pickers, overlays, data, feedback, navigation) or category ' +
    '(content, ui, forms, directives).',
  inputSchema: {
    tag: z.string().optional().describe('A purpose tag, e.g. "inputs" or "overlays"; the list names them all'),
    category: z.enum(['content', 'ui', 'forms', 'directives']).optional().describe('A docs category')
  },
  annotations: { readOnlyHint: true }
}, ({ tag, category }) => text(listComponents(lib(), { tag, category })))

server.registerTool('get_component', {
  title: 'Get a Becquerel UI component',
  description: 'Returns the reference of a component or directive of the installed Becquerel UI: description, the ' +
    'props (with v-model:<prop> rows for two-way bindings), events, slots and methods tables, and a runnable example. ' +
    'Sub-components (bc-card-title) return their parent\'s page.',
  inputSchema: {
    name: z.string().describe('The tag or name: bc-data-table, BcDataTable, data-table, v-tooltip')
  },
  annotations: { readOnlyHint: true }
}, ({ name }) => text(getComponent(lib(), name)))

server.registerTool('search', {
  title: 'Search the Becquerel UI reference',
  description: 'Searches every page of the installed Becquerel UI\'s reference (components, props, events, guides, ' +
    'utility classes) and returns the best pages with their matching lines. Use it to find which component does ' +
    'something ("date range", "drag to reorder") or which one has a prop or event.',
  inputSchema: {
    query: z.string().describe('Words to look for, e.g. "upload progress" or "update:selected"')
  },
  annotations: { readOnlyHint: true }
}, ({ query }) => text(search(lib(), query)))

server.registerTool('get_guide', {
  title: 'Get a Becquerel UI guide',
  description: 'Returns a guide of the installed Becquerel UI: setup (how projects are created, conventions, the index of every ' +
    'page), theme-builder (brand colors, createTheme), global-defaults, event-bus, messages-and-dialogs (this.$bcq ' +
    'alerts, confirms, snackbars), date-and-time-helpers, utility-css-classes, colors, typography and more. Without a ' +
    'topic it lists them.',
  inputSchema: {
    topic: z.string().optional().describe('A guide, e.g. "setup", "theme-builder", "event-bus"; omit to list them')
  },
  annotations: { readOnlyHint: true }
}, ({ topic }) => text(getGuide(lib(), topic)))

server.registerTool('check_template', {
  title: 'Check a template using Becquerel UI',
  description: 'Checks the bc-* components of a Vue template (or a whole .vue file) against the installed Becquerel ' +
    'UI: unknown components, props and events, the plain v-model (the components need v-model:<prop>) and ' +
    'v-model:<prop> on props that are not two-way, with the closest real names. Run it on every template you write ' +
    'or change.',
  inputSchema: {
    code: z.string().describe('The template or the whole .vue file')
  },
  annotations: { readOnlyHint: true }
}, ({ code }) => text(checkTemplate(lib(), code)))

await server.connect(new StdioServerTransport())
