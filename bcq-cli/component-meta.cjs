/*
 * Shared by bcq-cli/types.cjs, bcq-cli/docs-check.cjs and bcq-cli/web-types.cjs: finds the components installed by the library,
 * reads the options of their .vue files (as Babel AST nodes, nothing is executed) and the docs tables in public/data/pages.
 */

const fs = require('fs')
const path = require('path')
const { parse, babelParse } = require('vue/compiler-sfc')

const root = path.resolve(__dirname, '..')
const componentsDir = path.join(root, 'src/bcq-ui/components')

const parseJs = code => babelParse(code, { sourceType: 'module', plugins: ['jsx'] }).program

const keyName = prop => (prop.key.type === 'Identifier' ? prop.key.name : prop.key.value)

const camelize = str => str.replace(/-(\w)/g, (_, c) => c.toUpperCase())

// { where, descriptor, code, program, object (the default export), option (key -> AST property node of it) }
function readComponentSource (vueFile) {
  const where = path.relative(root, vueFile)
  const { descriptor } = parse(fs.readFileSync(vueFile, 'utf8'), { filename: vueFile })
  const code = descriptor.script && descriptor.script.content

  if (!code) throw new Error(`${where}: no <script> block`)

  const program = parseJs(code)
  const exported = program.body.find(n => n.type === 'ExportDefaultDeclaration')

  if (!exported || exported.declaration.type !== 'ObjectExpression') {
    throw new Error(`${where}: expected "export default { ... }"`)
  }

  const option = key => exported.declaration.properties.find(p => p.key && keyName(p) === key)

  return { where, descriptor, code, program, object: exported.declaration, option }
}

// { name: init node } of the top-level const declarations
function topLevelConsts (program) {
  return program.body
    .filter(node => node.type === 'VariableDeclaration')
    .reduce((consts, node) => node.declarations.reduce((all, declarator) => {
      if (declarator.id.type === 'Identifier' && declarator.init) {
        all[declarator.id.name] = declarator.init
      }
      return all
    }, consts), {})
}

// { localName: absolute file } of the relative default imports
function relativeImports (program, file) {
  return program.body
    .filter(node => node.type === 'ImportDeclaration' && node.source.value.startsWith('.'))
    .reduce((imports, node) => {
      const specifier = node.specifiers.find(spec => spec.type === 'ImportDefaultSpecifier')
      if (specifier) {
        const target = path.resolve(path.dirname(file), node.source.value)
        imports[specifier.local.name] = fs.existsSync(target) ? target : `${target}.js`
      }
      return imports
    }, {})
}

// the local mixins of an options object (e.g. ./mixins/card-props.js), in `mixins` order: [{ object, program, code, file }].
// A mixin file exports its options object directly or through a const (const sliderProps = {...}; export default sliderProps).
// Mixins imported from elsewhere (e.g. ../../mixins/methods, which has no props) are only followed if they are relative too.
function localMixins (object, program, file) {
  const imports = relativeImports(program, file)
  const mixins = object.properties.find(p => p.key && keyName(p) === 'mixins')
  return (mixins && mixins.value.type === 'ArrayExpression' ? mixins.value.elements : [])
    .filter(el => el.type === 'Identifier' && imports[el.name] && fs.existsSync(imports[el.name]))
    .map(el => {
      const mixinFile = imports[el.name]
      const code = fs.readFileSync(mixinFile, 'utf8')
      const mixinProgram = parseJs(code)
      const exported = mixinProgram.body.find(node => node.type === 'ExportDefaultDeclaration')
      let mixinObject = exported && exported.declaration
      if (mixinObject && mixinObject.type === 'Identifier') {
        mixinObject = topLevelConsts(mixinProgram)[mixinObject.name]
      }
      return mixinObject && mixinObject.type === 'ObjectExpression'
        ? { object: mixinObject, program: mixinProgram, code, file: mixinFile }
        : null
    })
    .filter(Boolean)
}

// --- reading a component's props, events, slots and methods, and the docs tables (shared by docs-check.cjs and web-types.cjs)

const pagesDir = path.join(root, 'public/data/pages')
// the bcq:create template, documenting a placeholder component
const IGNORED_PAGES = ['_page.json']

// like vue's hyphenate(): zIndex is z-index, also inside a name (itemsZIndex: items-z-index)
const kebabize = str => str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').toLowerCase()

// comparable form of a default value: no whitespace, single quotes, no quotes around object keys, no trailing commas
function normalizeCode (code) {
  return String(code)
    .replace(/"/g, '\'')
    .replace(/\s+/g, '')
    .replace(/'([\w$-]+)':/g, '$1:')
    .replace(/,(?=[\]}])/g, '')
}

// the value a factory/arrow default returns
function returnedNode (node) {
  const fn = node.type === 'ObjectMethod' ? node : node.value
  if (!fn || !['ObjectMethod', 'FunctionExpression', 'ArrowFunctionExpression'].includes(fn.type)) {
    return null
  }
  if (fn.body.type !== 'BlockStatement') {
    return fn.body
  }
  const statement = fn.body.body.find(n => n.type === 'ReturnStatement')
  return statement ? statement.argument : null
}

// { display, key } of a prop's default as Vue applies it: absent Boolean props are false.
// A default naming a top-level constant (e.g. defaultRoundness) shows that constant's value.
function readDefault (option, types, code, consts) {
  const slice = node => code.slice(node.start, node.end).replace(/\s+/g, ' ')
  if (!option) {
    return types.includes('Boolean') ? { display: 'false', key: 'false' } : { display: 'undefined', key: 'undefined' }
  }
  // a Function prop's default is the function itself, not a factory
  if (types.length === 1 && types[0] === 'Function') {
    return { display: 'function', key: null }
  }
  let node = returnedNode(option) || option.value
  if (node && node.type === 'Identifier' && consts[node.name]) {
    node = consts[node.name]
  }
  return node ? { display: slice(node), key: normalizeCode(slice(node)) } : { display: '?', key: null }
}

function readProps (propsNode, code, consts) {
  if (!propsNode) {
    return {}
  }
  if (propsNode.type === 'ArrayExpression') {
    return propsNode.elements.reduce((props, el) => {
      props[camelize(el.value)] = { types: [], required: false, default: { display: 'undefined', key: 'undefined' } }
      return props
    }, {})
  }
  return propsNode.properties.reduce((props, prop) => {
    const value = prop.value
    const typeNames = node => {
      if (!node) return []
      if (node.type === 'Identifier') return [node.name]
      if (node.type === 'ArrayExpression') return node.elements.filter(el => el.type === 'Identifier').map(el => el.name)
      return []
    }
    if (value.type !== 'ObjectExpression') {
      const types = typeNames(value)
      props[camelize(keyName(prop))] = { types, required: false, default: readDefault(null, types, code, consts) }
      return props
    }
    const option = key => value.properties.find(p => p.key && keyName(p) === key)
    const type = option('type')
    const required = option('required')
    const types = typeNames(type && type.value)
    props[camelize(keyName(prop))] = {
      types,
      required: !!(required && required.value.type === 'BooleanLiteral' && required.value.value),
      default: readDefault(option('default'), types, code, consts)
    }
    return props
  }, {})
}

const unique = list => list.filter((item, index) => list.indexOf(item) === index)

// the event names of every literal call like $emit('name') / $emitter.on('name') in the code
function literalCalls (code, pattern) {
  return (code.match(new RegExp(`${pattern}\\(\\s*['"][^'"]+['"]`, 'g')) || [])
    .map(match => match.replace(/^.*\(\s*['"]/, '').replace(/['"]$/, ''))
}

// props, events (declared emits + $emit calls), event bus events and methods of an options object, merged with its mixins' (the component's own win)
function readOptions (object, program, code, file) {
  const consts = topLevelConsts(program)
  const option = key => object.properties.find(p => p.key && keyName(p) === key)
  const result = { props: {}, events: [], busEvents: [], methods: [] }

  localMixins(object, program, file).forEach(local => {
    const mixin = readOptions(local.object, local.program, local.code, local.file)
    Object.assign(result.props, mixin.props)
    result.events = result.events.concat(mixin.events)
    result.busEvents = result.busEvents.concat(mixin.busEvents)
    result.methods = result.methods.concat(mixin.methods)
  })

  const emits = option('emits')
  const declared = !emits ? [] : emits.value.type === 'ArrayExpression'
    ? emits.value.elements.map(el => el.value)
    : emits.value.properties.map(keyName)
  const methods = option('methods')
  Object.assign(result.props, readProps(option('props') && option('props').value, code, consts))
  result.events = unique(result.events.concat(declared, literalCalls(code, '\\$emit')))
  result.busEvents = unique(result.busEvents.concat(literalCalls(code, '\\b(?:emitter|getEmitter\\(\\))\\.(?:on|emit|off)')))
  result.methods = unique(result.methods.concat(methods && methods.value.type === 'ObjectExpression' ? methods.value.properties.map(keyName) : []))
  return result
}

// names of the template's <slot> elements; a slot with a bound :name is reported as '[dynamic]'
function readSlots (ast) {
  const slots = []
  const walk = node => {
    if (node.type === 1 && node.tag === 'slot') {
      const attribute = node.props.find(p => p.type === 6 && p.name === 'name')
      const bound = node.props.find(p => p.type === 7 && p.name === 'bind' && p.arg && p.arg.content === 'name')
      slots.push(bound ? '[dynamic]' : attribute && attribute.value ? attribute.value.content : 'default')
    }
    (node.children || []).forEach(walk)
    // v-if/v-else branches
    ;(node.branches || []).forEach(walk)
  }
  if (ast) {
    walk(ast)
  }
  return slots.filter((name, index) => slots.indexOf(name) === index)
}

// slot names referenced as $slots.name or $slots['name'] (components that read their slot content instead of rendering a <slot>)
function slotReferences (code) {
  const pattern = /\$slots(?:\.([A-Za-z_$][\w$]*)|\[\s*['"]([^'"]+)['"]\s*\])/g
  return Array.from(code.matchAll(pattern), match => match[1] || match[2])
}

function readComponent (vueFile) {
  const { descriptor, code, program, object, option } = readComponentSource(vueFile)
  const options = readOptions(object, program, code, vueFile)
  const template = descriptor.template ? descriptor.template.content : ''
  const name = option('name').value.value
  return {
    name,
    tag: kebabize(name),
    file: path.relative(root, vueFile),
    props: options.props,
    events: unique(options.events.concat(literalCalls(template, '\\$emit'))),
    busEvents: options.busEvents,
    slots: unique(readSlots(descriptor.template && descriptor.template.ast).concat(slotReferences(code), slotReferences(template))),
    methods: options.methods
  }
}

// { 'bc-tag': [{ file, block }] } from every docs page
function readDocs () {
  const docs = {}
  fs.readdirSync(pagesDir, { recursive: true })
    .filter(file => file.endsWith('.json') && !IGNORED_PAGES.includes(path.basename(file)))
    .forEach(file => {
      const documentation = JSON.parse(fs.readFileSync(path.join(pagesDir, file), 'utf8')).documentation
      Object.keys(documentation || {}).forEach(tag => {
        docs[tag] = (docs[tag] || []).concat({ file: path.join('public/data/pages', file), block: documentation[tag] || {} })
      })
    })
  return docs
}

// installed components = exports of components/index.js (except the BcqUi installer)
function installedComponents () {
  const indexFile = path.join(componentsDir, 'index.js')
  const program = parseJs(fs.readFileSync(indexFile, 'utf8'))

  return program.body
    .filter(n => n.type === 'ExportNamedDeclaration' && n.source)
    .map(n => ({ exportName: n.specifiers[0].exported.name, dir: path.join(componentsDir, n.source.value) }))
    .filter(c => c.exportName !== 'BcqUi')
    .map(c => {
      // component folder's index.js imports the .vue file
      const index = parseJs(fs.readFileSync(path.join(c.dir, 'index.js'), 'utf8'))
      const vueImport = index.body.find(n => n.type === 'ImportDeclaration' && n.source.value.endsWith('.vue'))

      if (!vueImport) throw new Error(`${path.relative(root, c.dir)}/index.js: no .vue import found`)

      return { ...c, vueFile: path.join(c.dir, vueImport.source.value) }
    })
}

module.exports = {
  root,
  componentsDir,
  parseJs,
  keyName,
  camelize,
  readComponentSource,
  installedComponents,
  topLevelConsts,
  relativeImports,
  localMixins,
  pagesDir,
  kebabize,
  normalizeCode,
  unique,
  readComponent,
  readDocs
}
