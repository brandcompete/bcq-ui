import { createRequire } from 'node:module'
import { fileURLToPath, URL } from 'node:url'
import Sitemap from 'vite-plugin-sitemap'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import { hostname } from './package.json'
import sitemap from './sitemap.json'

// https://vite.dev/config/
// https://www.npmjs.com/package/vite-plugin-sitemap

// `--mode bundle` (npm run dev:bundle) runs the docs site against the built npm bundle
// in lib/ instead of the library sources, to verify the bundle works.
// Only the library imports in src/main.js are swapped; nothing else from the sources is loaded.
const BUNDLE_ENTRY = '\0bcq-ui-bundle-entry'
const EMPTY_MODULE = '\0bcq-ui-bundle-empty'
const VARIABLES_CSS = fileURLToPath(new URL('./lib/variables.css', import.meta.url))

function useLibraryBundle () {
  const mainJs = fileURLToPath(new URL('./src/main.js', import.meta.url))
  const variant = process.env.BCQ_BUNDLE === 'full' ? 'bcq-ui' : 'bcq-ui.min'

  return {
    name: 'bcq-use-library-bundle',
    enforce: 'pre',
    resolveId (source, importer) {
      if (importer !== mainJs) return null
      if (source === './lib.js') return BUNDLE_ENTRY
      // variables.css is shipped separately in lib/ (users import it themselves), so use that copy
      if (source === './bcq-ui/styles/variables.css') return VARIABLES_CSS
      // the bundle must be self-sufficient, so don't let the site load any other library CSS from the sources
      if (source.startsWith('./bcq-ui/')) return EMPTY_MODULE
      return null
    },
    load (id) {
      if (id === BUNDLE_ENTRY) {
        return `import '/lib/${variant}.css'\nexport { default } from '/lib/${variant}.js'\n`
      }
      if (id === EMPTY_MODULE) return ''
      return null
    },
    configResolved () {
      console.log(`\n  [bcq] docs site is using the library bundle: lib/${variant}.{js,css}\n`)
    }
  }
}

// the dev server keeps public/data/release-notes.json in step with the changelog (npm run build writes it too)
function writeReleaseNotesOnChange () {
  const { source, writeReleaseNotes } = createRequire(import.meta.url)('./bcq-cli/release-notes.cjs')

  return {
    name: 'bcq-release-notes',
    apply: 'serve',
    configureServer (server) {
      writeReleaseNotes()
      server.watcher.add(source)
      server.watcher.on('change', file => {
        if (file === source) {
          writeReleaseNotes()
        }
      })
    }
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [
    mode === 'bundle' && useLibraryBundle(),
    writeReleaseNotesOnChange(),
    vue(),
    vueDevTools(),
    Sitemap({
      hostname,
      dynamicRoutes: sitemap,
      readable: true
    })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  // every file gets a content hash, the entry too: nginx caches them for a year, and a new deploy never mixes with old cached files.
  // bcq-cli/ssr.cjs copies the entry's <script>/<link> tags from Vite's dist/index.html into the snapshots.
  // Never load the entry under another URL (e.g. with a ?query): the lazy chunks import it as ./index-<hash>.js,
  // and a second URL makes the browser run the whole app a second time.
  build: {
    chunkSizeWarningLimit: 666, // kB, default 500
    rollupOptions: {
      output: {
        entryFileNames: `assets/[name]-[hash].js`,
        chunkFileNames: `assets/[name]-[hash].js`,
        assetFileNames: `assets/[name]-[hash].[ext]`,
      },
    },
  },
}))
