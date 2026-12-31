/**
 * Imports both bundles (lib/bcq-ui.js and lib/bcq-ui.min.js) and the 3D engine in Node, where there is no document or window: code
 * touching them while a file loads would crash every server-rendered or pre-rendered app at the import.
 * Part of npm run build:bundle, which fails on a crash; npm run bcq:import-check alone (after a build).
 */
const path = require('path')
const { pathToFileURL } = require('url')

const root = path.resolve(__dirname, '..')
const bundles = ['lib/bcq-ui.js', 'lib/bcq-ui.min.js', 'lib/model-viewer-engine.js']

Promise.all(bundles.map(file => import(pathToFileURL(path.join(root, file)).href).then(() => null, error => `✗ ${file} can't be imported in Node: ${error.message}`))).then(results => {
  const failed = results.filter(Boolean)
  if (failed.length) {
    console.error(failed.join('\n'))
    process.exit(1)
  }
  console.log(`✓ ${bundles.join(', ')}: import in Node`)
})
