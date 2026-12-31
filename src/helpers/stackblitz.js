// "open in StackBlitz" for the runnable examples (config.codeFiles entries with "stackblitz": true): a project made
// from the create-becquerel template, rendering the example instead of the template's hello world page, directly in
// <bc-app>; only examples flagged "stackblitzLayout": true (the bc-layout page) keep the template's <bc-layout>.
// The sdk and the template files are separate chunks, loaded by preload() when an example is shown, so that the
// click opens the new window right away (browsers block windows opened long after the click)
import { version, name } from '../../package.json'

// the template as raw strings, without what a running project doesn't need (the lock file would pin an old bcq-ui)
const templateFiles = import.meta.glob([
  '/create-becquerel/template/**/*',
  '!**/node_modules/**',
  '!**/package-lock.json',
  '!**/_gitignore',
  '!**/README.md',
  '!**/AGENTS.md',
  '!**/CLAUDE.md',
  '!**/src/pages/hello-world.vue'
], {
  query: '?raw',
  import: 'default'
})

const TEMPLATE_PATH = '/create-becquerel/template/'
const EXAMPLE_FILE = 'src/pages/example.vue'

// [find, replace] on the template's App.vue: the same anchors create-becquerel's own edits rely on
const APP_EDITS = [
  ['import PageHelloWorld from \'./pages/hello-world.vue\'', 'import PageExample from \'./pages/example.vue\''],
  ['<template v-slot:main><page-hello-world /></template>', '<template v-slot:main><page-example /></template>'],
  ['    PageHelloWorld\n', '    PageExample\n']
]

// the template's app-wide components for this.$bcq: examples render the ones they need, two would show everything twice
const APP_WIDE_BLOCK = /( *)<!-- app-wide components:[\s\S]*?<bc-confirm-dialog \/>\n/

// the template's whole <bc-layout> block, which examples without a layout replace with the example alone
const LAYOUT_BLOCK = /( *)<bc-layout>[\s\S]*?<\/bc-layout>\n/

let loading = null

const stackBlitz = {
  preload () {
    if (!loading) {
      const files = Object.keys(templateFiles).map(path => templateFiles[path]().then(content => [path.replace(TEMPLATE_PATH, ''), content]))
      loading = Promise.all([import('@stackblitz/sdk'), Promise.all(files)]).then(([sdk, entries]) => ({
        sdk: sdk.default,
        files: Object.fromEntries(entries)
      }))
    }
    return loading
  },
  makeFiles (template, code, dark, layout, dependencies) {
    const files = { ...template }
    let app = files['src/App.vue']
    APP_EDITS.forEach(([find, replace]) => {
      if (!app.includes(find)) {
        throw new Error(`StackBlitz: "${find}" not found in the template's src/App.vue`)
      }
      app = app.replace(find, replace)
    })
    if (!APP_WIDE_BLOCK.test(app)) {
      throw new Error('StackBlitz: no app-wide components block found in the template\'s src/App.vue')
    }
    app = app.replace(APP_WIDE_BLOCK, '')
    if (!layout) {
      if (!LAYOUT_BLOCK.test(app)) {
        throw new Error('StackBlitz: no <bc-layout> block found in the template\'s src/App.vue')
      }
      app = app.replace(LAYOUT_BLOCK, '$1<page-example />\n')
    }
    files['src/App.vue'] = app.replace('      dark: true', `      dark: ${dark}`)
    // the template's bcq-ui version is only updated when create-becquerel is published
    const packageJson = JSON.parse(files['package.json'])
    packageJson.dependencies[name] = `^${version}`
    // packages of the example's own, e.g. three for <bc-model-viewer>
    Object.assign(packageJson.dependencies, dependencies)
    files['package.json'] = `${JSON.stringify(packageJson, null, 2)}\n`
    files[EXAMPLE_FILE] = code
    return files
  },
  open ({ title, description, code, dark = true, layout = false, dependencies = {} }) {
    return this.preload().then(({ sdk, files }) => {
      sdk.openProject({
        title,
        description,
        template: 'node',
        files: this.makeFiles(files, code, dark, layout, dependencies)
      }, {
        newWindow: true,
        openFile: EXAMPLE_FILE
      })
    })
  }
}

export default stackBlitz
