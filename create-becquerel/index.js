#!/usr/bin/env node
// create-becquerel: scaffolds a new Vue 3 + Vite (or Nuxt) project with Becquerel UI preconfigured.
// Usage: npm create becquerel@latest [dir] | pnpm create becquerel [dir] | yarn create becquerel [dir] | bun create becquerel [dir]
import { existsSync, readdirSync, mkdirSync, copyFileSync, rmSync, readFileSync, writeFileSync, statSync, renameSync } from 'node:fs'
import { basename, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { parseArgs } from 'node:util'
import * as p from '@clack/prompts'

const DEFAULT_NAME = 'becquerel-app'
const DOCS_URL = 'https://bcq-ui.brandcompete.com/'
// files allowed in a target folder that otherwise counts as empty
const IGNORED_EXISTING = ['.git', '.DS_Store', 'Thumbs.db']
// local leftovers in template/ that must never be copied into a new project
const SKIPPED_TEMPLATE_FILES = ['node_modules', 'dist', '.nuxt', '.output', '.data', 'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lock', 'bun.lockb']
const RENAMED_TEMPLATE_FILES = { _gitignore: '.gitignore' }

// Optional features, applied on top of the base template: the files in overlays/<name>/ are copied over the project,
// `dependencies` are added to its package.json and `edits` ([find, replace] pairs) are applied to its files.
// An edit whose `find` text is missing throws, so changes to the template that break a feature don't go unnoticed.
// `composition` holds what differs in a Composition API project (see featureFor()).
const OVERLAYS_DIR = fileURLToPath(new URL('./overlays', import.meta.url))
// Anchor comments in the starter page (hello-world.vue, index.vue with Nuxt): features insert their lines before them,
// then the CLI removes them (see removeAnchorLines()).
const INSTALLED_ANCHOR = '<!-- installed options -->'
const EXAMPLES_ANCHOR = '<!-- examples -->'
// anchor comment in template/AGENTS.md: features add their notes for AI coding assistants before it
const PROJECT_NOTES_ANCHOR = '<!-- project notes -->'

// edit that adds a line to the "What's installed" list of hello-world.vue
function installedLine (html) {
  return [INSTALLED_ANCHOR, `<li>${html}</li>\n      ${INSTALLED_ANCHOR}`]
}

// edit that adds a bullet to the "This project" list of AGENTS.md (markdown, lines wrapped by the caller)
function agentsLine (markdown) {
  return [PROJECT_NOTES_ANCHOR, `- ${markdown}\n${PROJECT_NOTES_ANCHOR}`]
}

const FEATURES = [
  {
    name: 'router',
    message: 'Add vue-router?',
    initialValue: true,
    dependencies: { 'vue-router': '^4.6.5' },
    edits: {
      'src/main.js': [
        ["import App from './App.vue'\n", "import App from './App.vue'\nimport router from './router'\n"],
        ['app.use(BcqUi)\n', 'app.use(router)\napp.use(BcqUi)\n']
      ],
      // the page is now rendered by the router (route "/"), not by App.vue itself
      'src/App.vue': [
        ['<template v-slot:main><page-hello-world /></template>', '<template v-slot:main><router-view /></template>'],
        ["import PageHelloWorld from './pages/hello-world.vue'\n\n", ''],
        ['  components: {\n    PageHelloWorld\n  },\n', '']
      ],
      'src/pages/hello-world.vue': [
        installedLine('<span :class="[\'font-semibold\']">vue-router</span>: this page is the <code>/</code> route, add more pages in <code>src/pages/</code> and register them in <code>src/router/index.js</code>')
      ],
      'AGENTS.md': [
        ['the starter page, rendered in the main slot of\n  `<bc-layout>` in `src/App.vue`.', 'the starter page (route `/`). vue-router renders\n  the current page in the main slot of `<bc-layout>` (`<router-view />` in `src/App.vue`).'],
        agentsLine('Routes are in `src/router/index.js`: register every new page there and link with `<router-link>` or\n  `this.$router.push()`.')
      ]
    },
    composition: {
      edits: {
        'src/App.vue': [
          ['<template v-slot:main><page-hello-world /></template>', '<template v-slot:main><router-view /></template>'],
          ["import PageHelloWorld from './pages/hello-world.vue'\n", '']
        ]
      }
    }
  },
  {
    name: 'axios',
    message: 'Add axios + vue-axios?',
    initialValue: true,
    dependencies: { axios: '^1.21.1', 'vue-axios': '^3.6.0' },
    edits: {
      'src/main.js': [
        ["import BcqUi from '@martin.ivanov.brandcompete/bcq-ui'\n", "import axios from 'axios'\nimport VueAxios from 'vue-axios'\nimport BcqUi from '@martin.ivanov.brandcompete/bcq-ui'\n"],
        ['app.use(BcqUi)\n', '// HTTP client, available in components as this.axios and this.$http\napp.use(VueAxios, axios)\napp.use(BcqUi)\n']
      ],
      // vue-axios's "ES module" build ends with a CommonJS/AMD fallback (module.exports = ...) that never runs in Vite,
      // but makes every build print a COMMONJS_VARIABLE_IN_ESM warning: hide that one warning, only for vue-axios
      'vite.config.js': [
        ['  plugins: [vue()]\n', [
          '  plugins: [vue()],',
          '  build: {',
          '    rolldownOptions: {',
          '      onLog (level, log, handler) {',
          '        // vue-axios\'s ES module build contains a CommonJS fallback that never runs in Vite: hide its harmless warning',
          '        if (log.code === \'COMMONJS_VARIABLE_IN_ESM\' && log.id?.includes(\'vue-axios\')) {',
          '          return',
          '        }',
          '        handler(level, log)',
          '      }',
          '    }',
          '  }',
          ''
        ].join('\n')]
      ],
      'src/pages/hello-world.vue': [
        installedLine('<span :class="[\'font-semibold\']">axios</span> + <span :class="[\'font-semibold\']">vue-axios</span>: make HTTP requests with <code>this.axios</code> or <code>this.$http</code> in any component')
      ],
      'AGENTS.md': [
        agentsLine('HTTP requests: `this.axios` or `this.$http` (axios + vue-axios, installed in `src/main.js`). Becquerel UI\n  components never fetch anything themselves: load the data and pass it in (props such as `items`, or the\n  Promise-returning ones such as `load-items`).')
      ]
    },
    // vue-axios only adds this.axios, which <script setup> can't reach: a module with an axios instance instead
    composition: {
      message: 'Add axios?',
      dependencies: { axios: '^1.21.1' },
      overlay: { from: 'axios-composition', to: '.' },
      edits: {
        'src/main.js': [],
        'vite.config.js': [],
        'src/pages/hello-world.vue': [
          installedLine('<span :class="[\'font-semibold\']">axios</span>: make HTTP requests with the <code>http</code> instance from <code>src/http.js</code>')
        ],
        'AGENTS.md': [
          agentsLine('HTTP requests: import the axios instance `http` from `src/http.js`. Becquerel UI components never fetch\n  anything themselves: load the data and pass it in (props such as `items`, or the Promise-returning ones such as\n  `load-items`).')
        ]
      }
    }
  },
  {
    name: 'pinia',
    message: 'Add Pinia?',
    initialValue: true,
    // @vue/devtools-api is a required peer of Pinia 4; declared explicitly because vue-router 4 brings in v6 of it
    dependencies: { pinia: '^4.1.0', '@vue/devtools-api': '^8.2.1' },
    edits: {
      'src/main.js': [
        ["import BcqUi from '@martin.ivanov.brandcompete/bcq-ui'\n", "import { createPinia } from 'pinia'\nimport BcqUi from '@martin.ivanov.brandcompete/bcq-ui'\n"],
        ['app.use(BcqUi)\n', '// state management, stores live in ./stores\napp.use(createPinia())\napp.use(BcqUi)\n']
      ],
      'src/pages/hello-world.vue': [
        installedLine('<span :class="[\'font-semibold\']">Pinia</span>: stores in <code>src/stores/</code>, see the counter example below'),
        [EXAMPLES_ANCHOR, `<pinia-counter />\n    ${EXAMPLES_ANCHOR}`],
        ['<script>\n', "<script>\nimport PiniaCounter from '../components/pinia-counter.vue'\n\n"],
        ["  name: 'PageHelloWorld',\n", "  name: 'PageHelloWorld',\n  components: {\n    PiniaCounter\n  },\n"]
      ],
      'AGENTS.md': [
        agentsLine('State shared between pages goes into Pinia stores in `src/stores/` (`src/stores/counter.js` is an example,\n  used by `src/components/pinia-counter.vue`).')
      ]
    },
    composition: {
      overlay: { from: 'pinia-composition', to: '.' },
      edits: {
        'src/pages/hello-world.vue': [
          installedLine('<span :class="[\'font-semibold\']">Pinia</span>: stores in <code>src/stores/</code>, see the counter example below'),
          [EXAMPLES_ANCHOR, `<pinia-counter />\n    ${EXAMPLES_ANCHOR}`],
          ["bcq-ui'\n\nconst bcq", "bcq-ui'\nimport PiniaCounter from '../components/pinia-counter.vue'\n\nconst bcq"]
        ]
      }
    }
  },
  // last: the other features insert their lines before app.use(BcqUi), which this one removes
  {
    name: 'auto-import',
    message: 'Import only the Becquerel UI components you use (smaller bundle)?',
    initialValue: true,
    devDependencies: { 'unplugin-vue-components': '^32.1.0' },
    edits: {
      'src/main.js': [
        ["import BcqUi from '@martin.ivanov.brandcompete/bcq-ui'\n", "import { createBcqApi, createEmitter } from '@martin.ivanov.brandcompete/bcq-ui'\n"],
        // without app.use(BcqUi) the components would create the event bus on first use: created here, this.$emitter
        // also exists for the app's own code before any of them mounts
        ['app.use(BcqUi)\n\n', '// Becquerel UI: no app.use(BcqUi), the components and directives your templates use are imported\n// at build time (unplugin-vue-components in vite.config.js), so the bundle only contains those.\n// What app.use(BcqUi) would create: the event bus (this.$emitter.on(event, handler), this.$emitter.emit(event, data))\n// and this.$bcq (this.$bcq.snackbar(\'Saved\'), await this.$bcq.confirm(\'Delete?\'), ...)\napp.config.globalProperties.$emitter = createEmitter()\napp.config.globalProperties.$bcq = createBcqApi(app)\n\n']
      ],
      'vite.config.js': [
        ["import vue from '@vitejs/plugin-vue'\n", "import vue from '@vitejs/plugin-vue'\nimport Components from 'unplugin-vue-components/vite'\nimport { BcqUiResolver } from '@martin.ivanov.brandcompete/bcq-ui/resolver'\n"],
        // dirs: [] leaves the app's own components to explicit imports
        ['  plugins: [vue()', '  plugins: [\n    vue(),\n    // <bc-*> components and v-* directives in templates import themselves from Becquerel UI\n    Components({ dirs: [], resolvers: [BcqUiResolver()] })\n  ']
      ],
      'src/pages/hello-world.vue': [
        installedLine('<span :class="[\'font-semibold\']">auto-import</span>: the Becquerel UI components and directives your templates use are imported at build time, nothing else ends up in the bundle')
      ],
      'AGENTS.md': [
        ['`src/main.js` installs the\n  library with `app.use(BcqUi)` (which creates the `this.$emitter` event bus and `this.$bcq`) and registers\n  `RecycleScroller`. Keep that setup.', '`src/main.js` creates the\n  `this.$emitter` event bus and `this.$bcq` and registers `RecycleScroller`. There is no `app.use(BcqUi)`:\n  `unplugin-vue-components` (`vite.config.js`) imports the `<bc-*>` components and `v-*` directives templates use,\n  so use them without importing or registering them. App-wide settings go to `app.use(BcqDefaults, ...)`. Keep that\n  setup.']
      ]
    }
  }
]

// The features of a Nuxt project, on top of template-nuxt/. No router: vue-router is part of
// Nuxt, which creates it from app/pages/.
const NUXT_MODULES_ANCHOR = '    // more Nuxt modules go here\n'
const NUXT_FEATURES = [
  {
    name: 'axios',
    message: 'Add axios?',
    // off: Nuxt's own useFetch() covers most apps
    initialValue: false,
    dependencies: { axios: '^1.21.1' },
    // a plugin instead of vue-axios: Nuxt types this.$axios by itself, and every request on the server gets its own instance
    overlay: { from: 'axios-nuxt', to: '.' },
    edits: {
      'app/pages/index.vue': [
        installedLine('<span :class="[\'font-semibold\']">axios</span>: make HTTP requests with <code>this.$axios</code> in any component, set up in <code>app/plugins/axios.js</code>')
      ],
      'AGENTS.md': [
        agentsLine('axios: `this.$axios` in components, `useNuxtApp().$axios` elsewhere (`app/plugins/axios.js`). Use it for requests\n  after user actions; for a page\'s own data wrap it, `useAsyncData(\'users\', () => $axios.get(url).then(({ data }) => data))`,\n  or it is requested twice, on the server and again in the browser.')
      ]
    },
    composition: {
      edits: {
        'app/pages/index.vue': [
          installedLine('<span :class="[\'font-semibold\']">axios</span>: make HTTP requests with <code>const { $axios } = useNuxtApp()</code> in any component, set up in <code>app/plugins/axios.js</code>')
        ],
        'AGENTS.md': [
          agentsLine('axios: `const { $axios } = useNuxtApp()` (`app/plugins/axios.js`). Use it for requests after user actions; for a\n  page\'s own data wrap it, `useAsyncData(\'users\', () => $axios.get(url).then(({ data }) => data))`, or it is\n  requested twice, on the server and again in the browser.')
        ]
      }
    }
  },
  {
    name: 'pinia',
    message: 'Add Pinia?',
    initialValue: true,
    dependencies: { pinia: '^4.1.1', '@pinia/nuxt': '^1.0.4', '@vue/devtools-api': '^8.2.1' },
    // the same store and component as in a Vite project, in Nuxt's app/ folder
    overlay: { from: 'pinia/src', to: 'app' },
    edits: {
      'nuxt.config.js': [
        [NUXT_MODULES_ANCHOR, `    // state management, stores live in app/stores\n    '@pinia/nuxt',\n${NUXT_MODULES_ANCHOR}`]
      ],
      'app/stores/counter.js': [
        ['src/components/', 'app/components/']
      ],
      'app/components/pinia-counter.vue': [
        ['src/stores/', 'app/stores/']
      ],
      'app/pages/index.vue': [
        installedLine('<span :class="[\'font-semibold\']">Pinia</span>: stores in <code>app/stores/</code>, see the counter example below'),
        [EXAMPLES_ANCHOR, `<pinia-counter />\n    ${EXAMPLES_ANCHOR}`]
      ],
      'AGENTS.md': [
        agentsLine('State shared between pages goes into Pinia stores in `app/stores/` (`app/stores/counter.js` is an example,\n  used by `app/components/pinia-counter.vue`).')
      ]
    },
    composition: {
      overlay: { from: 'pinia-composition/src', to: 'app' }
    }
  },
  {
    name: 'auto-import',
    message: 'Import only the Becquerel UI components you use (smaller bundle)?',
    initialValue: true,
    devDependencies: { 'unplugin-vue-components': '^32.1.0' },
    edits: {
      'app/plugins/bcq-ui.js': [
        ["import BcqUi from '@martin.ivanov.brandcompete/bcq-ui'\n", "import { BcqDefaults, createBcqApi, createEmitter } from '@martin.ivanov.brandcompete/bcq-ui'\n"],
        ["  // the locale of dates and times: without one the server's could differ from the visitor's\n  app.use(BcqUi, { locale: 'en-US' })\n", "  // Becquerel UI: no app.use(BcqUi), the components and directives your templates use are imported at build time\n  // (unplugin-vue-components in nuxt.config.js), so the bundle only contains those. What app.use(BcqUi) would create:\n  // the event bus (this.$emitter) and this.$bcq (this.$bcq.snackbar('Saved'), await this.$bcq.confirm('Delete?'), ...)\n  app.config.globalProperties.$emitter = createEmitter()\n  app.config.globalProperties.$bcq = createBcqApi(app)\n\n  // the locale of dates and times: without one the server's could differ from the visitor's\n  app.use(BcqDefaults, { locale: 'en-US' })\n"]
      ],
      'nuxt.config.js': [
        ['// https://nuxt.com/docs', "import { BcqUiResolver } from '@martin.ivanov.brandcompete/bcq-ui/resolver'\n\n// https://nuxt.com/docs"],
        // dirs: [] leaves the app's own components to Nuxt
        [NUXT_MODULES_ANCHOR, `    // <bc-*> components and v-* directives in templates import themselves from Becquerel UI\n    ['unplugin-vue-components/nuxt', { dirs: [], dts: false, resolvers: [BcqUiResolver()] }],\n${NUXT_MODULES_ANCHOR}`]
      ],
      'app/pages/index.vue': [
        installedLine('<span :class="[\'font-semibold\']">auto-import</span>: the Becquerel UI components and directives your templates use are imported at build time, nothing else ends up in the bundle')
      ],
      'AGENTS.md': [
        ['`app/plugins/bcq-ui.js` installs\n  the library with `app.use(BcqUi)` (which creates the `this.$emitter` event bus and `this.$bcq`) and registers\n  `RecycleScroller`. Keep that setup.', '`app/plugins/bcq-ui.js` creates\n  the `this.$emitter` event bus and `this.$bcq` and registers `RecycleScroller`. There is no `app.use(BcqUi)`:\n  `unplugin-vue-components` (`nuxt.config.js`) imports the `<bc-*>` components and `v-*` directives templates use,\n  so use them without importing or registering them. App-wide settings go to `app.use(BcqDefaults, ...)`. Keep that\n  setup.']
      ]
    }
  }
]

// The two kinds of projects: their template and where the parts the CLI edits are in it. pageTag: what renders the page
// in the main slot (with Vite: once the router feature is applied)
const PROJECTS = {
  vite: {
    label: 'Vue 3 + Vite',
    templateDir: fileURLToPath(new URL('./template', import.meta.url)),
    app: 'src/App.vue',
    page: 'src/pages/hello-world.vue',
    title: ['index.html', '<title>Becquerel App</title>', (name) => `<title>${name}</title>`],
    pageTag: '<router-view />',
    setup: 'src/main.js',
    features: FEATURES,
    // the app's script in a Composition API project, by theme
    compositionApp: (dark) => `import { ref } from 'vue'\nimport PageHelloWorld from './pages/hello-world.vue'\n\nconst dark = ref(${dark})`,
    typescript: {
      overlay: 'typescript',
      types: 'src/env.d.ts',
      check: 'vue-tsc --noEmit',
      renamed: ['src/main.js', 'vite.config.js', 'src/router/index.js', 'src/stores/counter.js', 'src/http.js']
    }
  },
  nuxt: {
    label: 'Nuxt',
    templateDir: fileURLToPath(new URL('./template-nuxt', import.meta.url)),
    app: 'app/app.vue',
    page: 'app/pages/index.vue',
    title: ['nuxt.config.js', "title: 'Becquerel App'", (name) => `title: '${name}'`],
    pageTag: '<NuxtPage />',
    setup: 'app/plugins/bcq-ui.js',
    features: NUXT_FEATURES,
    // ref() is one of Nuxt's own auto-imports
    compositionApp: (dark) => `const dark = ref(${dark})`,
    typescript: {
      overlay: 'typescript-nuxt',
      types: 'app/types/bcq-ui.d.ts',
      check: 'nuxt typecheck',
      renamed: ['nuxt.config.js', 'app/plugins/bcq-ui.js', 'app/plugins/axios.js', 'app/stores/counter.js']
    }
  }
}

// the Node versions the newest Nuxt runs on (its "engines"): ^22.22.3 || ^24.15.0 || >=26
function runsNewestNuxt (version = process.versions.node) {
  const [major, minor, patch] = version.split('.').map(Number)
  return major >= 26 || (major === 24 && minor >= 15) || (major === 22 && (minor > 22 || (minor === 22 && patch >= 3)))
}

// The areas of <bc-layout> in the templates' App.vue: the template passes every slot (with a comment), and the layout
// renders an area whenever its slot is passed, even an empty one, so the slots of the areas not chosen are removed.
// No area at all: no <bc-layout>, the page renders in a plain <main>.
const LAYOUT_AREAS = [
  { value: 'header', label: 'Header', hint: 'with the project name', text: 'a header', slots: ['header'] },
  { value: 'left', label: 'Left sidebar', text: 'a left sidebar', slots: ['sidebar-left', 'sidebar-left-controls'] },
  { value: 'right', label: 'Right sidebar', text: 'a right sidebar', slots: ['sidebar-right', 'sidebar-right-controls'] },
  { value: 'footer', label: 'Footer', text: 'a footer', slots: ['footer'] }
]
const DEFAULT_LAYOUT = ['header', 'left']

// "--layout header,left" -> ['header', 'left'], "--layout none" -> []; null for unknown areas
function parseLayout (value) {
  const areas = value.split(',').map((area) => area.trim().toLowerCase()).filter(Boolean)
  if (areas.length === 1 && areas[0] === 'none') {
    return []
  }
  const known = LAYOUT_AREAS.map((area) => area.value)
  return areas.length && areas.every((area) => known.includes(area)) ? known.filter((area) => areas.includes(area)) : null
}

// "a header, a left sidebar and a footer"
function listAreas (areas) {
  const texts = LAYOUT_AREAS.filter((area) => areas.includes(area.value)).map((area) => area.text)
  return texts.length > 1 ? `${texts.slice(0, -1).join(', ')} and ${texts.at(-1)}` : texts[0]
}

// after the features (the router changes what the main slot holds): keeps the chosen areas' slots, puts the project
// name into the header, or replaces the whole <bc-layout> with <main> when no area was chosen
function applyLayout (root, project, areas, projectName) {
  const appPath = join(root, project.app)
  let app = readFileSync(appPath, 'utf8')
  const agentsPath = join(root, 'AGENTS.md')
  let agents = readFileSync(agentsPath, 'utf8')
  const replaceOnce = (content, find, replace, file) => {
    if (!content.includes(find)) {
      throw new Error(`Layout: "${find.trim()}" not found in ${file}`)
    }
    return content.replace(find, () => replace)
  }
  if (areas.length) {
    for (const area of LAYOUT_AREAS) {
      for (const slot of area.slots) {
        const line = new RegExp(`^ *<template v-slot:${slot}>.*</template>\\n`, 'm')
        if (!line.test(app)) {
          throw new Error(`Layout: the ${slot} slot not found in ${project.app}`)
        }
        if (!areas.includes(area.value)) {
          app = app.replace(line, '')
        }
      }
    }
    if (areas.includes('header')) {
      app = replaceOnce(app, '<template v-slot:header><!-- header --></template>', `<template v-slot:header>${projectName}</template>`, project.app)
    }
    agents = replaceOnce(agents, PROJECT_NOTES_ANCHOR, `- The layout is \`<bc-layout>\` in \`${project.app}\` with ${listAreas(areas)}. It shows an area whenever its slot\n  is passed, even an empty one: add an area by adding its slot (e.g. \`v-slot:footer\`, or \`v-slot:sidebar-right\`\n  and \`v-slot:sidebar-right-controls\`), remove one by deleting its slots.\n${PROJECT_NOTES_ANCHOR}`, 'AGENTS.md')
  } else {
    const block = /( *)<bc-layout>\n[\s\S]*?<template v-slot:main>([\s\S]*?)<\/template>\n[\s\S]*?<\/bc-layout>\n/
    if (!block.test(app)) {
      throw new Error(`Layout: no <bc-layout> block with a main slot found in ${project.app}`)
    }
    app = app.replace(block, (all, indent, main) => `${indent}<main>${main}</main>\n`)
    agents = replaceOnce(agents, `and laid out with \`<bc-layout>\` (\`${project.app}\`);`, `(\`${project.app}\`, without \`<bc-layout>\`);`, 'AGENTS.md')
    // the sentence about where pages render, as the router feature left it or not
    const routed = `the current page in the main slot of \`<bc-layout>\` (\`${project.pageTag}\` in \`${project.app}\`).`
    agents = agents.includes(routed)
      ? agents.replace(routed, () => `the current page in the \`<main>\` element of \`${project.app}\` (\`${project.pageTag}\`).`)
      : replaceOnce(agents, 'rendered in the main slot of\n  `<bc-layout>` in `src/App.vue`.', 'rendered in the `<main>` element of\n  `src/App.vue`.', 'AGENTS.md')
    agents = replaceOnce(agents, PROJECT_NOTES_ANCHOR, `- There is no \`<bc-layout>\`: the pages render in \`<main>\` in \`${project.app}\`. For a header, sidebars or a\n  footer, wrap it in \`<bc-layout>\` (read \`lib/ai/layout.md\` of the library first).\n${PROJECT_NOTES_ANCHOR}`, 'AGENTS.md')
  }
  writeFileSync(appPath, app)
  writeFileSync(agentsPath, agents)
  applyEdits(root, {
    [project.page]: [
      installedLine(areas.length
        ? `<span :class="['font-semibold']">Layout</span>: <code>&lt;bc-layout&gt;</code> in <code>${project.app}</code> with ${listAreas(areas)}`
        : `<span :class="['font-semibold']">No layout</span>: this page renders in <code>&lt;main&gt;</code> in <code>${project.app}</code>, add <code>&lt;bc-layout&gt;</code> there for a header or sidebars`)
    ]
  }, 'Layout')
}

// git init is offered only when git is installed and the target folder is not already inside a repository (a
// monorepo, or "." in a folder with .git, which --force keeps): a nested repository there would be a mistake
function canInitGit (root) {
  if (spawnSync('git', ['--version'], { stdio: 'ignore' }).status !== 0) {
    return false
  }
  // the target folder may not exist yet: ask from its nearest existing parent
  let dir = root
  while (!existsSync(dir)) {
    dir = resolve(dir, '..')
  }
  return spawnSync('git', ['rev-parse', '--is-inside-work-tree'], { cwd: dir, stdio: 'ignore' }).status !== 0
}

const HELP = `Usage: create-becquerel [dir] [options]

Scaffold a new Vue 3 + Vite (or Nuxt) project with Becquerel UI preconfigured.
Use "." as dir to scaffold into the current folder.

Options:
  --theme <theme>  "dark" or "light" theme, without asking (default: dark)
  --layout <areas> the <bc-layout> areas, without asking: any of header, left, right, footer (comma-separated),
                   or "none" for no <bc-layout> (default: header,left)
  --ts             TypeScript project, without asking
  --js             JavaScript project, without asking (default)
  --api <style>    "options" or "composition": the API style of the components, without asking (default: options)
  --nuxt           Nuxt project (server-side rendering) instead of Vite, without asking; vue-router is always
                   part of it, so --router and --no-router don't apply
  --no-nuxt        Vue 3 + Vite project, without asking (default)
  --router         add vue-router without asking
  --no-router      don't add vue-router
  --axios          add axios + vue-axios (with --nuxt: axios as this.$axios) without asking
  --no-axios       don't add axios + vue-axios
  --pinia          add Pinia without asking
  --no-pinia       don't add Pinia
  --auto-import    import only the Becquerel UI components the templates use, without asking
  --no-auto-import register all Becquerel UI components with app.use(BcqUi)
  --install        install dependencies without asking
  --no-install     skip installing dependencies
  --git            initialize a git repository without asking (skipped inside an existing repository)
  --no-git         don't initialize a git repository
  -f, --force      empty the target folder if it is not empty (keeps .git)
  -h, --help       show this help
  -v, --version    show the version

Docs: ${DOCS_URL}`

function parseCliArgs () {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      ...Object.fromEntries(FEATURES.flatMap(({ name }) => [[name, { type: 'boolean' }], [`no-${name}`, { type: 'boolean' }]])),
      install: { type: 'boolean' },
      'no-install': { type: 'boolean' },
      git: { type: 'boolean' },
      'no-git': { type: 'boolean' },
      theme: { type: 'string' },
      api: { type: 'string' },
      layout: { type: 'string' },
      nuxt: { type: 'boolean' },
      'no-nuxt': { type: 'boolean' },
      ts: { type: 'boolean' },
      js: { type: 'boolean' },
      force: { type: 'boolean', short: 'f' },
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' }
    }
  })
  return {
    dir: positionals[0],
    // feature name -> true (--x), false (--no-x) or undefined (ask)
    features: Object.fromEntries(FEATURES.map(({ name }) => [name, values[`no-${name}`] ? false : values[name]])),
    install: values['no-install'] ? false : values.install,
    git: values['no-git'] ? false : values.git,
    theme: values.theme === undefined ? undefined : values.theme.trim().toLowerCase(),
    api: values.api === undefined ? undefined : values.api.trim().toLowerCase(),
    // the raw --layout value, checked by parseLayout() in main()
    layout: values.layout,
    // true (--nuxt), false (--no-nuxt) or undefined (ask)
    nuxt: values['no-nuxt'] ? false : values.nuxt,
    // true (--ts), false (--js) or undefined (ask)
    typescript: values.js ? false : values.ts,
    force: Boolean(values.force),
    help: Boolean(values.help),
    version: Boolean(values.version)
  }
}

// npm, pnpm, yarn and bun all set npm_config_user_agent to e.g. "pnpm/9.15.0 npm/? node/v22.12.0 darwin arm64"
function detectPackageManager () {
  const name = (process.env.npm_config_user_agent || '').split(' ')[0].split('/')[0]
  return ['npm', 'pnpm', 'yarn', 'bun'].includes(name) ? name : 'npm'
}

function commandsFor (pm) {
  return {
    install: pm === 'yarn' ? 'yarn' : `${pm} install`,
    dev: pm === 'npm' ? 'npm run dev' : `${pm} dev`,
    build: pm === 'npm' ? 'npm run build' : `${pm} build`
  }
}

// "My Cool App!" -> "my-cool-app": the one name used for the folder, package.json, the page header and <title>.
// Always a valid npm package name: lowercase, only a-z, 0-9, ".", "_", "~" and single dashes, none of them at the ends
// (so it is also safe to write into App.vue and index.html as is). Empty if nothing usable is left.
function toProjectName (name) {
  return name
    .trim()
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '') // "Über Café" -> "Uber Cafe"
    .toLowerCase()
    .replace(/[^a-z\d._~-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^[-._~]+|[-._~]+$/g, '')
}

const THEMES = ['dark', 'light']
const API_STYLES = ['options', 'composition']
const INVALID_NAME = 'Please use letters or digits, e.g. my-app'

// removes the lines that hold only an anchor comment (they're for the CLI, not for the new project)
function removeAnchorLines (root, project) {
  const anchorLines = {
    [project.page]: [INSTALLED_ANCHOR, EXAMPLES_ANCHOR],
    'AGENTS.md': [PROJECT_NOTES_ANCHOR]
  }
  for (const [file, anchors] of Object.entries(anchorLines)) {
    const path = join(root, file)
    const lines = readFileSync(path, 'utf8').split('\n')
    writeFileSync(path, lines.filter((line) => !anchors.includes(line.trim())).join('\n'))
  }
}

function applyEdits (root, edits, label) {
  for (const [file, fileEdits] of Object.entries(edits)) {
    const path = join(root, file)
    let content = readFileSync(path, 'utf8')
    for (const [find, replace] of fileEdits) {
      if (!content.includes(find)) {
        throw new Error(`${label}: "${find.trim()}" not found in ${file}`)
      }
      content = content.replace(find, () => replace)
    }
    writeFileSync(path, content)
  }
}

function isEmptyDir (dir) {
  return !existsSync(dir) || readdirSync(dir).every((file) => IGNORED_EXISTING.includes(file))
}

function emptyDir (dir) {
  for (const file of readdirSync(dir)) {
    if (file !== '.git') {
      rmSync(join(dir, file), { recursive: true, force: true })
    }
  }
}

function copyDir (from, to) {
  mkdirSync(to, { recursive: true })
  for (const file of readdirSync(from)) {
    if (SKIPPED_TEMPLATE_FILES.includes(file)) {
      continue
    }
    const source = join(from, file)
    const target = join(to, RENAMED_TEMPLATE_FILES[file] || file)
    if (statSync(source).isDirectory()) {
      copyDir(source, target)
    } else {
      copyFileSync(source, target)
    }
  }
}

function applyFeature (root, feature, pkg) {
  // overlays/<name>/ over the project, or the part of another overlay a feature names
  const overlay = join(OVERLAYS_DIR, feature.overlay ? feature.overlay.from : feature.name)
  if (existsSync(overlay)) {
    copyDir(overlay, feature.overlay ? join(root, feature.overlay.to) : root)
  }
  Object.assign(pkg.dependencies, feature.dependencies)
  if (feature.devDependencies) {
    pkg.devDependencies = { ...pkg.devDependencies, ...feature.devDependencies }
  }
  applyEdits(root, feature.edits || {}, `Feature "${feature.name}"`)
}

// a feature as the chosen API style needs it: `composition` replaces its parts, the edits file by file
function featureFor (feature, composition) {
  const own = composition && feature.composition
  return own ? { ...feature, ...own, edits: { ...feature.edits, ...own.edits } } : feature
}

// Composition API, before the features: the templates are the same, only the scripts are replaced, and $bcq comes from
// useBcq() (see finishComposition() for the texts features still edit)
const COMPOSITION_PAGE = `import { useBcq } from '@martin.ivanov.brandcompete/bcq-ui'

const bcq = useBcq()

// confirm() resolves true or false once the user answers
async function askToDelete () {
  const confirmed = await bcq.confirm({ title: 'Delete the draft?', message: 'This cannot be undone.', confirmLabel: 'Delete', color: 'danger' })
  bcq.notify({ text: confirmed ? 'The draft was deleted.' : 'Nothing was deleted.', color: confirmed ? 'danger' : 'secondary' })
}`

function convertToComposition (root, project, dark) {
  for (const [file, script] of [[project.app, project.compositionApp(dark)], [project.page, COMPOSITION_PAGE]]) {
    const path = join(root, file)
    const content = readFileSync(path, 'utf8')
    const block = /<script>\n[\s\S]*<\/script>/
    if (!block.test(content)) {
      throw new Error(`Composition API: no <script> block found in ${file}`)
    }
    writeFileSync(path, content.replace(block, () => `<script setup>\n${script}\n</script>`))
  }
  applyEdits(root, {
    [project.app]: [
      ['they show what this.$bcq asks for', 'they show what useBcq() asks for']
    ],
    [project.page]: [
      ['<code>this.$bcq</code>', '<code>useBcq()</code>'],
      ['@click="$bcq.snackbar(', '@click="bcq.snackbar(']
    ]
  }, 'Composition API')
}

// after everything else, as the features and TypeScript look for the original sentences: no `this` in the setup's
// comments, AGENTS.md and README.md
function finishComposition (root, project, typescript) {
  const setup = typescript ? project.setup.replace(/\.js$/, '.ts') : project.setup
  for (const file of [setup, 'AGENTS.md', 'README.md']) {
    const path = join(root, file)
    writeFileSync(path, readFileSync(path, 'utf8')
      .replaceAll('this.$router.push()', 'useRouter().push()')
      .replaceAll('this.$', '$')
      .replaceAll('`dark` data property', '`dark` ref')
      .replaceAll('only in `mounted` or event handlers', 'only in `onMounted()` or event handlers'))
  }
  applyEdits(root, {
    'AGENTS.md': [
      ['- Components use the Options API, like the starter files; match the existing code.\n', `- Components use the Composition API with \`<script setup${typescript ? ' lang="ts"' : ''}>\`, like the starter files; match the existing code.
  The library's docs and examples use the Options API: their templates work as they are, their scripts have to be
  translated. \`useBcq()\` and \`useEmitter()\` (imported from \`@martin.ivanov.brandcompete/bcq-ui\`, called at the top of
  \`<script setup>\`) return what the docs call \`this.$bcq\` and \`this.$emitter\`.\n`]
    ]
  }, 'Composition API')
}

// TypeScript is applied last, after the features: it converts whatever the project ended up with.
// The project's typescript.renamed files go from .js to .ts when they exist (mentions of their paths are updated too).
// TypeScript 7 (the native compiler) has no JS API, which vue-tsc 3 needs, so stay on 6.x until vue-tsc supports 7
const TS_DEV_DEPENDENCIES = { typescript: '^6.0.3', 'vue-tsc': '^3.3.14' }
// file types in which paths of renamed files are updated
const TS_TEXT_FILES = ['.vue', '.ts', '.html', '.md', '.json']

function listFiles (dir) {
  return readdirSync(dir).flatMap((file) => {
    const path = join(dir, file)
    if (file === 'node_modules' || file === '.git') {
      return []
    }
    return statSync(path).isDirectory() ? listFiles(path) : [path]
  })
}

function convertToTypeScript (root, project, pkg, composition) {
  // tsconfig.json and the types of this.$emitter; tsconfig.json replaces the template's jsconfig.json
  copyDir(join(OVERLAYS_DIR, project.typescript.overlay), root)
  rmSync(join(root, 'jsconfig.json'), { force: true })
  // vue-axios's own types break the other packages' types for `this` (see the comment in this file),
  // so tsconfig.json points 'vue-axios' to corrected types (types only, Vite still uses the real package)
  if (pkg.dependencies['vue-axios']) {
    copyDir(join(OVERLAYS_DIR, 'typescript-axios'), root)
    const tsconfigPath = join(root, 'tsconfig.json')
    const tsconfig = JSON.parse(readFileSync(tsconfigPath, 'utf8'))
    tsconfig.compilerOptions.paths = { 'vue-axios': ['./src/types/vue-axios.d.ts'] }
    writeFileSync(tsconfigPath, `${JSON.stringify(tsconfig, null, 2)}\n`)
  }

  const renamed = project.typescript.renamed.filter((file) => existsSync(join(root, file)))
  for (const file of renamed) {
    renameSync(join(root, file), join(root, file.replace(/\.js$/, '.ts')))
  }

  for (const path of listFiles(root)) {
    if (!TS_TEXT_FILES.some((extension) => path.endsWith(extension))) {
      continue
    }
    let content = readFileSync(path, 'utf8')
    const original = content
    for (const file of renamed) {
      content = content.replaceAll(file, file.replace(/\.js$/, '.ts'))
    }
    // <script> -> <script lang="ts"> + defineComponent(), so `this` is typed in the Options API
    if (path.endsWith('.vue') && content.includes('<script>')) {
      const file = relative(root, path)
      for (const find of ['<script>\n', 'export default {\n', '}\n</script>']) {
        if (!content.includes(find)) {
          throw new Error(`TypeScript: "${find.trim()}" not found in ${file}`)
        }
      }
      content = content
        .replace('<script>\n', "<script lang=\"ts\">\nimport { defineComponent } from 'vue'\n")
        .replace('export default {\n', 'export default defineComponent({\n')
        .replace('}\n</script>', '})\n</script>')
        .replace("from 'vue'\nexport default", "from 'vue'\n\nexport default")
    }
    if (path.endsWith('.vue')) {
      content = content.replace('<script setup>\n', '<script setup lang="ts">\n')
    }
    if (content !== original) {
      writeFileSync(path, content)
    }
  }

  applyEdits(root, {
    [project.page]: [
      installedLine('<span :class="[\'font-semibold\']">TypeScript</span>: types are checked by <code>vue-tsc</code> when you build, settings in <code>tsconfig.json</code>')
    ],
    'AGENTS.md': [
      // the Composition API's sentence: finishComposition()
      ...(composition ? [] : [['- Components use the Options API, like the starter files;', '- Components use the Options API in `<script lang="ts">` with `defineComponent()`, like the starter files;']]),
      agentsLine(`TypeScript: the build runs \`${project.typescript.check}\` first, so type errors fail it. \`this.$emitter\` is typed in\n  \`${project.typescript.types}\`; settings are in \`tsconfig.json\`.`)
    ]
  }, 'TypeScript')

  pkg.devDependencies = sortKeys({ ...pkg.devDependencies, ...TS_DEV_DEPENDENCIES })
  pkg.scripts.build = `${project.typescript.check} && ${pkg.scripts.build}`
}

function sortKeys (object) {
  return Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)))
}

function cancelled (value) {
  if (p.isCancel(value)) {
    p.cancel('Cancelled.')
    process.exit(1)
  }
  return value
}

async function main () {
  const args = parseCliArgs()
  if (args.help) {
    console.log(HELP)
    return
  }
  if (args.version) {
    console.log(JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version)
    return
  }

  const interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY)
  const pm = detectPackageManager()
  const commands = commandsFor(pm)

  p.intro('Becquerel UI: new Vue 3 project')

  // 1. project name = target folder
  let dir = args.dir
  if (!dir) {
    dir = interactive
      ? cancelled(await p.text({
        message: 'Project name:',
        placeholder: 'e.g. my-app',
        validate: (value) => toProjectName(basename(value || '')) ? undefined : INVALID_NAME
      }))
      : DEFAULT_NAME
  }
  dir = dir.trim().replace(/[/\\]+$/, '') || '.'
  const inCurrentDir = resolve(dir) === process.cwd()
  let projectName
  let root
  if (inCurrentDir) {
    // the existing folder keeps its own name, only the project name is cleaned up
    root = process.cwd()
    projectName = toProjectName(basename(root)) || DEFAULT_NAME
  } else {
    // the new folder's own name is cleaned up, its parent folders are left alone
    const typedName = basename(dir)
    projectName = toProjectName(typedName)
    if (!projectName) {
      p.cancel(`"${typedName}" can't be used as a project name. ${INVALID_NAME}.`)
      process.exit(1)
    }
    dir = dir.slice(0, dir.length - typedName.length) + projectName
    root = resolve(dir)
    if (projectName !== typedName) {
      p.log.info(`Project name: ${projectName}`)
    }
  }

  // 2. a target folder that is not empty
  if (!isEmptyDir(root)) {
    const where = inCurrentDir ? 'The current folder' : `Folder "${dir}"`
    let action = args.force ? 'empty' : 'cancel'
    if (!args.force && interactive) {
      action = cancelled(await p.select({
        message: `${where} is not empty. What should happen?`,
        initialValue: 'cancel',
        options: [
          { value: 'cancel', label: 'Cancel' },
          { value: 'empty', label: 'Remove existing files and continue', hint: 'keeps .git' },
          { value: 'merge', label: 'Keep existing files and continue', hint: 'files from the template overwrite files with the same name' }
        ]
      }))
    }
    if (action === 'cancel') {
      p.cancel(`${where} is not empty.${interactive ? '' : ' Use --force to empty it.'}`)
      process.exit(1)
    }
    if (action === 'empty') {
      emptyDir(root)
    }
  }

  // 3. Vite or Nuxt
  let nuxt = args.nuxt
  if (nuxt === undefined) {
    nuxt = interactive
      ? cancelled(await p.confirm({ message: 'Use Nuxt (server-side rendering)?', initialValue: false }))
      : false
  }
  const project = nuxt ? PROJECTS.nuxt : PROJECTS.vite
  if (nuxt) {
    if (args.features.router !== undefined) {
      p.log.info('vue-router is always part of Nuxt: every file in app/pages is a route.')
    }
    if (!runsNewestNuxt()) {
      p.log.warn(`The newest Nuxt needs Node.js 22.22.3, 24.15 or 26 and later (this is ${process.versions.node}). npm installs an older Nuxt 4 that runs here; other package managers may stop or warn.`)
    }
  }

  // 4. theme (<bc-app :dark="dark"> in App.vue)
  let theme = args.theme
  if (theme !== undefined && !THEMES.includes(theme)) {
    p.cancel(`Unknown theme "${args.theme}". Use ${THEMES.map((name) => `--theme ${name}`).join(' or ')}.`)
    process.exit(1)
  }
  if (theme === undefined) {
    theme = interactive
      ? cancelled(await p.select({
        message: 'Theme:',
        initialValue: 'dark',
        options: [
          { value: 'dark', label: 'Dark' },
          { value: 'light', label: 'Light' }
        ]
      }))
      : 'dark'
  }

  // 5. layout areas (<bc-layout> in App.vue; none: no layout)
  let layout = DEFAULT_LAYOUT
  if (args.layout !== undefined) {
    layout = parseLayout(args.layout)
    if (!layout) {
      p.cancel(`Unknown layout "${args.layout}". Use --layout with any of ${LAYOUT_AREAS.map((area) => area.value).join(', ')} (comma-separated), or --layout none.`)
      process.exit(1)
    }
  } else if (interactive) {
    layout = cancelled(await p.multiselect({
      message: 'Layout areas (none: no <bc-layout>):',
      initialValues: DEFAULT_LAYOUT,
      required: false,
      options: LAYOUT_AREAS.map(({ value, label, hint }) => ({ value, label, hint }))
    }))
  }

  // 6. JavaScript or TypeScript
  let typescript = args.typescript
  if (typescript === undefined) {
    typescript = interactive
      ? cancelled(await p.select({
        message: 'Language:',
        initialValue: false,
        options: [
          { value: false, label: 'JavaScript' },
          { value: true, label: 'TypeScript' }
        ]
      }))
      : false
  }

  // 7. Options or Composition API
  let api = args.api
  if (api !== undefined && !API_STYLES.includes(api)) {
    p.cancel(`Unknown API style "${args.api}". Use ${API_STYLES.map((name) => `--api ${name}`).join(' or ')}.`)
    process.exit(1)
  }
  if (api === undefined) {
    api = interactive
      ? cancelled(await p.select({
        message: 'API style:',
        initialValue: 'options',
        options: [
          { value: 'options', label: 'Options API', hint: 'as in the Becquerel UI docs' },
          { value: 'composition', label: 'Composition API', hint: '<script setup>' }
        ]
      }))
      : 'options'
  }
  const composition = api === 'composition'

  // 8. optional features (non-interactive: only the ones passed as flags)
  const features = []
  for (const feature of project.features.map((item) => featureFor(item, composition))) {
    let enabled = args.features[feature.name]
    if (enabled === undefined) {
      enabled = interactive
        ? cancelled(await p.confirm({ message: feature.message, initialValue: feature.initialValue }))
        : false
    }
    if (enabled) {
      features.push(feature)
    }
  }

  // Nuxt's build on Node 20 leaves out a file one of axios's dependencies needs (Node 20.19 loads its "module-sync"
  // export, the file tracer expects that only from Node 22 on): every page of the built app would be an error 500
  if (nuxt && features.some(({ name }) => name === 'axios') && Number(process.versions.node.split('.')[0]) < 22) {
    p.log.warn('axios in a built Nuxt app needs Node.js 22 or later: built with Node.js 20, its server fails to start pages. The dev server works.')
  }

  // 9. install now?
  let install = args.install
  if (install === undefined) {
    install = interactive
      ? cancelled(await p.confirm({ message: `Install dependencies with ${pm}?`, initialValue: true }))
      : false
  }

  // 10. git repository? (non-interactive: only with --git; no question when it can't be done)
  let git = args.git
  if (git !== false) {
    const possible = canInitGit(root)
    if (git && !possible) {
      p.log.info('Skipping git init: git is not installed, or the folder is already inside a git repository.')
    }
    if (git === undefined && possible && interactive) {
      git = cancelled(await p.confirm({ message: 'Initialize a git repository?', initialValue: true }))
    }
    git = Boolean(git) && possible
  }

  // 11. copy the template, apply the API style, the features, the layout (and TypeScript)
  copyDir(project.templateDir, root)
  const pkgPath = join(root, 'package.json')
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  pkg.name = projectName
  const [titleFile, title, toTitle] = project.title
  applyEdits(root, {
    [project.app]: [
      ['      dark: true\n', `      dark: ${theme === 'dark'}\n`]
    ],
    [titleFile]: [
      [title, toTitle(projectName)]
    ],
    'AGENTS.md': [
      ['`npm run dev` starts the dev server, `npm run build` builds', `\`${commands.dev}\` starts the dev server, \`${commands.build}\` builds`]
    ]
  }, 'Project name and theme')
  if (composition) {
    convertToComposition(root, project, theme === 'dark')
  }
  for (const feature of features) {
    applyFeature(root, feature, pkg)
  }
  applyLayout(root, project, layout, projectName)
  if (typescript) {
    convertToTypeScript(root, project, pkg, composition)
  }
  if (composition) {
    finishComposition(root, project, typescript)
  }
  removeAnchorLines(root, project)
  pkg.dependencies = sortKeys(pkg.dependencies)
  if (pkg.devDependencies) {
    pkg.devDependencies = sortKeys(pkg.devDependencies)
  }
  writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`)
  const extras = [typescript ? 'TypeScript' : null, composition ? 'Composition API' : null, ...features.map(({ name }) => name)].filter(Boolean)
  p.log.success(`${project.label} project created in ${root}${extras.length ? ` (with ${extras.join(', ')})` : ''}`)

  // 12. install
  let installed = false
  if (install) {
    p.log.step(`Running ${commands.install}...`)
    const [command, ...commandArgs] = commands.install.split(' ')
    const result = spawnSync(command, commandArgs, {
      cwd: root,
      stdio: 'inherit',
      shell: process.platform === 'win32'
    })
    installed = result.status === 0
    if (!installed) {
      p.log.error(`${commands.install} failed. Run it yourself in the project folder.`)
    }
  }

  // 13. git init, after the install (.gitignore already leaves out node_modules and dist); only init, no commit: a
  // commit fails without user.name/user.email, and many want to make the first one themselves
  if (git) {
    const result = spawnSync('git', ['init'], { cwd: root, stdio: 'ignore' })
    if (result.status === 0) {
      p.log.success('Initialized a git repository.')
    } else {
      p.log.warn('git init failed. The project is fine: run git init yourself in the project folder.')
    }
  }

  // 14. next steps
  const steps = []
  if (!inCurrentDir) {
    const cdPath = relative(process.cwd(), root)
    steps.push(`cd ${cdPath.includes(' ') ? `"${cdPath}"` : cdPath}`)
  }
  if (!installed) {
    steps.push(commands.install)
  }
  steps.push(commands.dev)
  p.note(steps.join('\n'), 'Next steps')
  if (nuxt) {
    // the address is printed before the question, so an unanswered one looks like a server that doesn't work
    p.log.info('On the first start Nuxt asks in the terminal whether it may collect anonymous usage data: pages load only after you answer.')
  }
  p.outro(`Docs: ${DOCS_URL}`)
}

main().catch((error) => {
  p.log.error(error.message)
  process.exit(1)
})
