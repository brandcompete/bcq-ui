// Syncs the templates (template/ and template-nuxt/) with the Becquerel UI library in this repository:
// - sets the @martin.ivanov.brandcompete/bcq-ui version in their package.json to ^<library version>
// - copies lib/variables.css to their variables.css
// Runs automatically at the end of the library's `npm run build:bundle` (so the release commit has it) and before
// this package's `npm publish` (prepublishOnly); run it manually with `npm run sync`.
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '../..')
// the templates and where each keeps variables.css
const templates = {
  template: 'src/styles/variables.css',
  'template-nuxt': 'app/assets/css/variables.css'
}

const library = JSON.parse(readFileSync(resolve(repoRoot, 'package.json'), 'utf8'))

for (const [name, variables] of Object.entries(templates)) {
  const pkgPath = resolve(here, '..', name, 'package.json')
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  pkg.dependencies[library.name] = `^${library.version}`
  writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`)
  console.log(`${name}/package.json: ${library.name} -> ^${library.version}`)

  copyFileSync(resolve(repoRoot, 'lib/variables.css'), resolve(here, '..', name, variables))
  console.log(`${name}/${variables}: copied from lib/variables.css`)
}
