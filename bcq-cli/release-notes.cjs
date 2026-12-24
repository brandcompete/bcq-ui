/*
 * Parses the release notes (public/data/components-md/CHANGELOG.md) into public/data/release-notes.json, one entry
 * per version ({ version, date, intro, items: [{ title, text }] }, see src/helpers/release-notes.js), for the
 * release notes page and anyone reading the docs site's data.
 *
 * Run: npm run bcq:release-notes (also part of npm run build; the dev server rewrites it whenever the changelog changes)
 */

const fs = require('fs')
const path = require('path')
const { pathToFileURL } = require('url')

const root = path.resolve(__dirname, '..')
const source = path.join(root, 'public/data/components-md/CHANGELOG.md')
const target = path.join(root, 'public/data/release-notes.json')
const parser = path.join(root, 'src/helpers/release-notes.js')

function writeReleaseNotes () {
  return import(pathToFileURL(parser).href).then(({ parseReleaseNotes }) => {
    const releases = parseReleaseNotes(fs.readFileSync(source, 'utf8'))
    const json = `${JSON.stringify(releases, null, 2)}\n`
    // unchanged content isn't rewritten, so the dev server's file watcher doesn't loop
    if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== json) {
      fs.writeFileSync(target, json)
    }
    return releases
  })
}

module.exports = {
  source,
  writeReleaseNotes
}

if (require.main === module) {
  writeReleaseNotes().then(releases => {
    console.log(`✓ ${path.relative(root, target)}: ${releases.length} versions from ${path.relative(root, source)}`)
  }).catch(error => {
    console.error(error)
    process.exit(1)
  })
}
