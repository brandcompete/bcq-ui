/**
 * Writes lib/resolver.js + lib/resolver.d.ts: the resolver for unplugin-vue-components, so an app's templates import
 * only the components and directives they use (`<bc-btn>` imports BcBtn from the package, `v-tooltip` vTooltip),
 * instead of app.use(BcqUi) registering everything.
 *
 * The names come from the installed components (src/bcq-ui/components/index.js) and src/bcq-ui/directives/index.js,
 * so a resolver never claims a Bc* component of the app itself. Last step of npm run build:bundle (the readable bundle
 * pass empties lib/).
 *
 * Usage (vite.config.js):
 *   import Components from 'unplugin-vue-components/vite'
 *   import { BcqUiResolver } from '@martin.ivanov.brandcompete/bcq-ui/resolver'
 *   plugins: [vue(), Components({ resolvers: [BcqUiResolver()] })]
 */
const fs = require('fs')
const path = require('path')
const { root, installedComponents } = require('./component-meta.cjs')

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
const outDir = path.join(root, 'lib')

// the registered name of each component: its name option (what app.use(BcqUi) registers and the types use)
const components = installedComponents()
  .map(c => (fs.readFileSync(c.vueFile, 'utf8').match(/\n {2}name: '(\w+)'/) || [])[1])
  .filter(Boolean)
  .sort()

// unplugin-vue-components passes directives by their PascalCase name without the v (v-scroll-lock: ScrollLock)
const directivesSource = fs.readFileSync(path.join(root, 'src/bcq-ui/directives/index.js'), 'utf8')
const directives = [...directivesSource.matchAll(/export \{ default as v(\w+) \}/g)].map(m => m[1]).sort()

const banner = `/*!
 * ${pkg.appName} v${pkg.version} - resolver for unplugin-vue-components
 * ${pkg.name}
 * Docs: ${pkg.website}
 * Released under the ${pkg.license} License.
 */
`

const js = `${banner}
const COMPONENTS = new Set(${JSON.stringify(components)})
const DIRECTIVES = new Set(${JSON.stringify(directives)})
const FROM = ${JSON.stringify(pkg.name)}

/**
 * Resolves <bc-*> components and the v-* directives of ${pkg.appName} to named imports from the package.
 * options.directives: false leaves the directives alone (e.g. when they are registered by hand).
 */
export function BcqUiResolver (options = {}) {
  const resolvers = [{
    type: 'component',
    resolve: name => COMPONENTS.has(name) ? { name, from: FROM } : undefined
  }]
  if (options.directives !== false) {
    resolvers.push({
      type: 'directive',
      resolve: name => DIRECTIVES.has(name) ? { name: \`v\${name}\`, from: FROM } : undefined
    })
  }
  return resolvers
}

export default BcqUiResolver
`

const dts = `${banner}
export interface BcqUiResolverOptions {
  /** Resolve the v-* directives too (default true) */
  directives?: boolean
}

export interface BcqUiComponentResolver {
  type: 'component' | 'directive'
  resolve: (name: string) => { name: string, from: string } | undefined
}

/** Resolves <bc-*> components and the v-* directives to named imports from the package */
export declare function BcqUiResolver (options?: BcqUiResolverOptions): BcqUiComponentResolver[]

export default BcqUiResolver
`

fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(path.join(outDir, 'resolver.js'), js)
fs.writeFileSync(path.join(outDir, 'resolver.d.ts'), dts)
console.log(`✓ lib/resolver.js: ${components.length} components, ${directives.length} directives`)
