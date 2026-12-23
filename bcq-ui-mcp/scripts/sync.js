// Copies the library's reference for AI coding assistants into data/, the fallback the server answers from outside a
// project (or for a project whose installed bcq-ui has no lib/ai yet):
// - lib/ai/ -> data/ai/, lib/web-types.json -> data/web-types.json
// - the library version -> data/version.json
// Runs automatically at the end of the library's `npm run build:bundle` and before this package's `npm publish`
// (prepublishOnly); run it manually with `npm run sync`.
import { readFileSync, writeFileSync, copyFileSync, cpSync, rmSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '../..')
const dataDir = resolve(here, '../data')

const library = JSON.parse(readFileSync(resolve(repoRoot, 'package.json'), 'utf8'))

rmSync(dataDir, { recursive: true, force: true })
mkdirSync(dataDir, { recursive: true })
cpSync(resolve(repoRoot, 'lib/ai'), resolve(dataDir, 'ai'), { recursive: true })
copyFileSync(resolve(repoRoot, 'lib/web-types.json'), resolve(dataDir, 'web-types.json'))
writeFileSync(resolve(dataDir, 'version.json'), `${JSON.stringify({ version: library.version }, null, 2)}\n`)
console.log(`bcq-ui-mcp/data: lib/ai and web-types.json of bcq-ui ${library.version}`)
