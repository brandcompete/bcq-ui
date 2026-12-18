/*
 * Generates src/bcq-ui-components.d.ts: TypeScript declarations for every component
 * installed by the library (Vue's `GlobalComponents` interface), so editors with Vue
 * tooling get prop autocomplete and type checking for <bc-*> components in templates.
 *
 * Source of truth:
 *   - src/bcq-ui/components/index.js  -> which components are installed
 *   - each component's .vue file       -> its `name`, `props` and `emits`, incl. those of its local mixins
 *                                         (e.g. ./mixins/card-props.js; the component's own props win)
 *
 * Runtime prop types are mapped to TS types (String -> string, [String, Number] -> string | number, ...).
 * `required: true` props are mandatory, all others optional. Emits become `on*` handler props.
 *
 * Run: npm run bcq:types (also runs at the start of npm run build:bundle)
 */

const fs = require('fs')
const path = require('path')
const { root, keyName, camelize, readComponentSource, installedComponents, localMixins } = require('./component-meta.cjs')

const outFile = path.join(root, 'src/bcq-ui-components.d.ts')

const TYPE_MAP = {
  String: 'string',
  Number: 'number',
  Boolean: 'boolean',
  Array: 'any[]',
  Object: 'Record<string, any>',
  Function: '(...args: any[]) => any',
  Date: 'Date',
  Symbol: 'symbol'
}

const warnings = []

const handlerName = event => 'on' + camelize(event).replace(/^./, c => c.toUpperCase())

// runtime type node (Identifier or ArrayExpression of Identifiers) -> TS type string
function tsType (node, where) {
  if (!node) return 'any'
  if (node.type === 'Identifier') {
    if (TYPE_MAP[node.name]) return TYPE_MAP[node.name]
    warnings.push(`${where}: unknown prop type "${node.name}", using any`)
    return 'any'
  }
  if (node.type === 'ArrayExpression') {
    const types = [...new Set(node.elements.map(el => tsType(el, where)))]
    // a function type inside a union must be parenthesized: any[] | ((...args: any[]) => any)
    const union = types.map(type => types.length > 1 && type.includes('=>') ? `(${type})` : type)
    return union.length ? union.join(' | ') : 'any'
  }
  if (node.type === 'NullLiteral') return 'any'
  warnings.push(`${where}: unsupported prop type expression, using any`)
  return 'any'
}

// literal default values are shown as @default in editor tooltips
function defaultDoc (node, code) {
  if (!node) return null
  if (['StringLiteral', 'NumericLiteral', 'BooleanLiteral', 'NullLiteral'].includes(node.type)) {
    return code.slice(node.start, node.end)
  }
  return null
}

function readProps (propsNode, code, where) {
  const props = []

  // props: ['a', 'b'] -> untyped
  if (propsNode.type === 'ArrayExpression') {
    propsNode.elements.forEach(el => props.push({ name: el.value, type: 'any', required: false }))
    return props
  }

  propsNode.properties.forEach(prop => {
    const name = keyName(prop)
    const value = prop.value
    const at = `${where} prop "${name}"`

    // shorthand: foo: String / foo: [String, Number]
    if (value.type !== 'ObjectExpression') {
      props.push({ name, type: tsType(value, at), required: false })
      return
    }

    const option = key => value.properties.find(p => p.key && keyName(p) === key)
    const type = option('type')
    const required = option('required')
    const def = option('default')

    props.push({
      name,
      type: tsType(type && type.value, at),
      required: !!(required && required.value.type === 'BooleanLiteral' && required.value.value),
      default: defaultDoc(def && def.value, code)
    })
  })

  return props
}

function readEmits (emitsNode) {
  if (!emitsNode) return []
  if (emitsNode.type === 'ArrayExpression') return emitsNode.elements.map(el => el.value)
  if (emitsNode.type === 'ObjectExpression') return emitsNode.properties.map(keyName)
  return []
}

// props and emits of an options object, after those of its local mixins (recursively); a prop defined again replaces the earlier one
function readOptions (object, program, code, file) {
  const where = path.relative(root, file)
  const option = key => object.properties.find(p => p.key && keyName(p) === key)
  const props = new Map()
  let emits = []

  localMixins(object, program, file).forEach(mixin => {
    const options = readOptions(mixin.object, mixin.program, mixin.code, mixin.file)
    options.props.forEach(prop => props.set(prop.name, prop))
    emits = emits.concat(options.emits)
  })

  const ownProps = option('props')
  const ownEmits = option('emits')
  if (ownProps) {
    readProps(ownProps.value, code, where).forEach(prop => props.set(prop.name, prop))
  }
  emits = emits.concat(readEmits(ownEmits && ownEmits.value))

  return {
    props: [...props.values()],
    emits: emits.filter((event, index) => emits.indexOf(event) === index)
  }
}

function readComponent (vueFile) {
  const { where, code, program, object, option } = readComponentSource(vueFile)
  const name = option('name')

  if (!name) throw new Error(`${where}: component has no "name" option`)

  return {
    name: name.value.value,
    ...readOptions(object, program, code, vueFile)
  }
}

function render (components) {
  const quote = s => (/^[A-Za-z_$][\w$]*$/.test(s) ? s : `'${s}'`)

  // each component's props as an interface of its own (BcBtnProps), used for the component and for the app's defaults
  const propInterfaces = components.map(c => {
    const lines = []
    c.props.forEach(p => {
      if (p.default) lines.push(`  /** @default ${p.default} */`)
      lines.push(`  ${quote(p.name)}${p.required ? '' : '?'}: ${p.type}`)
    })
    return lines.length
      ? `export interface ${c.name}Props {\n${lines.join('\n')}\n}`
      : `export interface ${c.name}Props {}`
  })

  const blocks = components.map(c => {
    const handlers = c.emits.map(e => `      ${quote(handlerName(e))}?: (...args: any[]) => any`)
    return handlers.length
      ? `    ${c.name}: DefineComponent<${c.name}Props & {\n${handlers.join('\n')}\n    }>`
      : `    ${c.name}: DefineComponent<${c.name}Props>`
  })

  return [
    '// AUTO-GENERATED by bcq-cli/types.cjs from src/bcq-ui/components - do not edit by hand.',
    '// Regenerate with: npm run bcq:types (also part of npm run build:bundle)',
    '',
    "import type { DefineComponent, Directive, GlobalComponents } from 'vue'",
    '',
    ...propInterfaces,
    '',
    '/** The app\'s defaults by component: app.use(BcqUi, { defaults: { BcBtn: { roundness: \'sm\' } } }) */',
    'export interface BcqComponentDefaults {',
    ...components.map(c => `  ${c.name}?: Partial<${c.name}Props>`),
    '}',
    '',
    "declare module 'vue' {",
    '  export interface GlobalComponents {',
    blocks.join('\n'),
    '  }',
    '}',
    '',
    '// the named exports: import { BcBtn, vTooltip } from the package',
    ...components.map(c => `export declare const ${c.name}: GlobalComponents['${c.name}']`),
    ...directiveExports().map(name => `export declare const ${name}: Directive`),
    ''
  ].join('\n')
}

// the directives' export names (vTooltip, ...) from src/bcq-ui/directives/index.js
function directiveExports () {
  const source = fs.readFileSync(path.join(root, 'src/bcq-ui/directives/index.js'), 'utf8')
  return [...source.matchAll(/export \{ default as (\w+) \}/g)].map(m => m[1])
}

const components = installedComponents().map(c => {
  const component = readComponent(c.vueFile)

  if (component.name !== c.exportName) {
    warnings.push(`${path.relative(root, c.vueFile)}: name "${component.name}" differs from export "${c.exportName}" (using the name, which is what gets registered)`)
  }

  return component
})

components.sort((a, b) => a.name.localeCompare(b.name))
fs.writeFileSync(outFile, render(components))

warnings.forEach(w => console.warn(`  warning: ${w}`))
console.log(`✓ ${path.relative(root, outFile)}: ${components.length} components, ${components.reduce((n, c) => n + c.props.length, 0)} props`)
