/**
 * Checks that every component registers the bc-* components and the directives its template uses in its own
 * components/directives options. Without it, a component works with app.use(BcqUi) (everything global) but breaks
 * when imported by name or through the resolver, where nothing is global.
 *
 * Reads every .vue file under src/bcq-ui/components (local parts such as stepper-actions.vue included): tags
 * <bc-x>/<BcX>, quoted 'bc-x' names of known components (<component :is="'bc-card'">) and v-x directives of
 * src/bcq-ui/directives. Its own tag (a recursive component) needs no registration.
 * First step of npm run build:bundle, which fails on a missing registration; npm run bcq:registrations alone.
 */
const fs = require('fs')
const path = require('path')
const { root, componentsDir } = require('./component-meta.cjs')

const kebab = s => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
const camel = s => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase())

const vueFiles = []
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).forEach(entry => {
  const full = path.join(dir, entry.name)
  if (entry.isDirectory()) walk(full)
  else if (entry.name.endsWith('.vue')) vueFiles.push(full)
})
walk(componentsDir)

// every component's registered tag (from its name option)
const known = new Set(vueFiles.map(f => (fs.readFileSync(f, 'utf8').match(/\n {2}name: '(\w+)'/) || [])[1]).filter(Boolean).map(kebab))
const directives = fs.readdirSync(path.join(root, 'src/bcq-ui/directives'))
  .filter(f => f.endsWith('.js') && f !== 'index.js')
  .map(f => f.replace('.js', ''))

// the keys of an options block such as components: { BcBtn, BcIcon } or directives: { scrollLock: ScrollLock }
function optionKeys (script, option) {
  const block = script.match(new RegExp(`\\n {2}${option}: \\{\\n([\\s\\S]*?)\\n {2}\\}`))
  return block ? block[1].split(',').map(s => s.trim().split(':')[0].trim()).filter(Boolean) : []
}

const problems = []
vueFiles.forEach(file => {
  const source = fs.readFileSync(file, 'utf8')
  const template = (source.match(/<template>([\s\S]*)<\/template>\s*<script/) || [])[1] || ''
  const script = (source.match(/<script>([\s\S]*?)<\/script>/) || [])[1] || ''
  const own = kebab((script.match(/\n {2}name: '(\w+)'/) || [])[1] || '')
  const tags = new Set()
  ;[...template.matchAll(/<(bc-[a-z-]+)/g)].forEach(m => tags.add(m[1]))
  ;[...template.matchAll(/<(Bc[A-Za-z]+)/g)].forEach(m => tags.add(kebab(m[1])))
  ;[...template.matchAll(/'(bc-[a-z-]+)'/g)].forEach(m => { if (known.has(m[1])) tags.add(m[1]) })
  tags.delete(own)
  const registered = new Set(optionKeys(script, 'components').map(kebab))
  const registeredDirectives = new Set(optionKeys(script, 'directives').map(kebab))
  const where = path.relative(root, file)
  tags.forEach(tag => {
    if (!known.has(tag)) problems.push(`${where}: <${tag}> is no Becquerel UI component`)
    else if (!registered.has(tag)) problems.push(`${where}: <${tag}> is used but not in components`)
  })
  directives.forEach(name => {
    if (new RegExp(`\\sv-${name}(?=[\\s=.:>/])`).test(template) && !registeredDirectives.has(name)) {
      problems.push(`${where}: v-${name} is used but not in directives (${camel(name)})`)
    }
  })
})

if (problems.length) {
  problems.forEach(p => console.error(`  ✗ ${p}`))
  console.error(`✗ ${problems.length} missing registration${problems.length === 1 ? '' : 's'}: components must register what their template uses (see bcq-cli/registrations.cjs)`)
  process.exit(1)
}
console.log(`✓ registrations: ${vueFiles.length} components register what their templates use`)
