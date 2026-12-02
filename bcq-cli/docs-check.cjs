/*
 * Compares the documentation tables in public/data/pages/**.json with the components themselves
 * and reports the differences. With --fix (npm run bcq:docs-fix), or after confirming the prompt, it also fixes
 * what it can in the JSON (edited as text, one row per line); the rest is marked "manual".
 *
 * Source of truth: each installed component's .vue file (see component-meta.cjs)
 *   - props: name, type, required, default (incl. the props of local mixins, e.g. ./mixins/card-props.js)
 *   - events: `emits` plus every $emit('...') in the script and template
 *   - slots: the <slot> elements of the template, plus $slots.<name> used in the script or template (slots read in code, e.g. the steps of <bc-stepper>)
 *   - methods: only checks that documented methods exist (public and internal methods can't be told apart)
 * Not checked: descriptions, and the demo pages.
 *
 * Run: npm run bcq:docs-check (report, then asks to fix) / npm run bcq:docs-fix (fixes without asking)
 */

const fs = require('fs')
const path = require('path')
const chalk = require('chalk')
const { root, keyName, camelize, readComponentSource, installedComponents, topLevelConsts, localMixins } = require('./component-meta.cjs')

const pagesDir = path.join(root, 'public/data/pages')
// the bcq:create template, documenting a placeholder component
const IGNORED_PAGES = ['_page.json']

const kebabize = str => str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

// 'update:visible-columns' and 'update:visibleColumns' are the same event
const eventKey = name => name.split(':').map(camelize).join(':')

const stripTags = html => String(html).replace(/<[^>]*>/g, '')

// comparable form of a default value: no whitespace, single quotes, no quotes around object keys, no trailing commas
function normalizeCode (code) {
  return String(code)
    .replace(/"/g, '\'')
    .replace(/\s+/g, '')
    .replace(/'([\w$-]+)':/g, '$1:')
    .replace(/,(?=[\]}])/g, '')
}

// docs default -> comparable form; bare words (e.g. GET) are strings
function normalizeDocsDefault (value) {
  if (value === undefined || value === 'undefined') {
    return 'undefined'
  }
  if (typeof value !== 'string') {
    return normalizeCode(JSON.stringify(value))
  }
  const text = value.trim()
  if (/^(-?\d+(\.\d+)?|true|false|null)$/.test(text) || /^['"[{(]/.test(text)) {
    return normalizeCode(text)
  }
  return normalizeCode(`'${text}'`)
}

const normalizeType = types => types.map(type => type.trim()).filter(Boolean).sort().join('|')

const docsType = value => normalizeType(String(value).split(/[|,]/))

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
    .map(match => match.replace(/^[^(]*\(\s*['"]/, '').replace(/['"]$/, ''))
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
  result.busEvents = unique(result.busEvents.concat(literalCalls(code, '\\bemitter\\.(?:on|emit|off)')))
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

// comparable prop name, as Vue maps attributes to props: dropdown-z-index -> dropdownZIndex, but dropdown-zindex -> dropdownZindex
const nameKey = name => camelize(String(name))

// for spotting misspellings only: case and dashes ignored
const looseKey = name => String(name).toLowerCase().replace(/-/g, '')

const vModelKey = name => `<code>v-model:</code>${kebabize(name)}`

// the docs props table as [{ key, row, vModel, name }] (name: camelCase, from the key)
function docsProps (props) {
  return Object.keys(props || {}).map(key => {
    const text = stripTags(key).trim()
    const vModel = /^v-model:/.test(text)
    return { key, row: props[key], vModel, name: camelize(text.replace(/^v-model:/, '')) }
  })
}

function levenshtein (a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index)
  Array.from(a).forEach((charA, i) => {
    let previous = row[0]
    row[0] = i + 1
    Array.from(b).forEach((charB, j) => {
      const current = row[j + 1]
      row[j + 1] = Math.min(row[j + 1] + 1, row[j] + 1, previous + (charA === charB ? 0 : 1))
      previous = current
    })
  })
  return row[b.length]
}

// pairs documented-but-unknown props with undocumented ones they are a misspelling/old name of (label-ley -> label-key,
// icon-provider -> icons-provider): close enough by edit distance, closest pairs first, each name used once
function matchRenames (extra, missing) {
  const pairs = []
  extra.forEach(row => missing.forEach(name => {
    const a = looseKey(row.name)
    const b = looseKey(name)
    const distance = levenshtein(a, b)
    if (distance <= Math.max(2, Math.floor(Math.max(a.length, b.length) * 0.3))) {
      pairs.push({ row, name, distance })
    }
  }))
  const used = new Set()
  return pairs
    .sort((x, y) => x.distance - y.distance)
    .filter(pair => {
      if (used.has(pair.row.key) || used.has(`prop:${pair.name}`)) {
        return false
      }
      used.add(pair.row.key)
      used.add(`prop:${pair.name}`)
      return true
    })
}

// the docs form of a component's type/default; an untyped prop gets the type of its literal default
function docsTypeValue (prop) {
  if (prop.types.length) {
    return prop.types.join(' | ')
  }
  const display = prop.default.display
  if (/^['"`]/.test(display)) return 'String'
  if (display === 'true' || display === 'false') return 'Boolean'
  if (/^-?\d+(\.\d+)?$/.test(display)) return 'Number'
  if (display.startsWith('[')) return 'Array'
  if (display.startsWith('{')) return 'Object'
  return ''
}

function docsDefaultValue (prop) {
  const display = prop.default.display
  if (display === 'true' || display === 'false') {
    return display === 'true'
  }
  if (/^-?\d+(\.\d+)?$/.test(display)) {
    return Number(display)
  }
  return display.replace(/"/g, '\'')
}

// [{ message, fix }] for a component and its docs block; fix (or null) is what --fix does:
// { section, op: 'set' | 'rename' | 'add', key, newKey, value }
function compare (component, block) {
  const issues = []
  const issue = (message, fix = null) => issues.push({ message, fix })
  const label = name => `${kebabize(name).padEnd(16)} `
  const updates = component.events.map(eventKey)
  const hasUpdate = name => updates.includes(eventKey(`update:${name}`))
  const propNames = Object.keys(component.props)
  const findProp = name => propNames.find(other => nameKey(other) === nameKey(name))

  const rows = docsProps(block.props)
  const documentedNames = rows.map(row => nameKey(row.name))
  const missing = propNames.filter(name => !documentedNames.includes(nameKey(name)))
  const extra = rows.filter(row => !findProp(row.name))
  const renames = matchRenames(extra, missing)
  const renamedTo = row => (renames.find(pair => pair.row.key === row.key) || {}).name

  rows.forEach(row => {
    const renamed = renamedTo(row)
    const name = renamed || findProp(row.name)
    let key = row.key
    if (!name) {
      issue(`extra prop      ${label(row.name)}documented, but the component has no such prop`)
      return
    }
    const prop = component.props[name]
    const wantedKey = row.vModel || hasUpdate(name) ? vModelKey(name) : kebabize(name)
    const brokenHtml = (row.key.match(/<code>/g) || []).length !== (row.key.match(/<\/code>/g) || []).length
    if (renamed) {
      issue(`misspelled prop ${label(row.name)}the component has ${kebabize(name)} (rename, keeping the description)`, { section: 'props', op: 'rename', key, newKey: wantedKey })
      key = wantedKey
    } else if (brokenHtml) {
      issue(`broken HTML     ${label(name)}name: "${row.key}"`, { section: 'props', op: 'rename', key, newKey: wantedKey })
      key = wantedKey
    } else if (!row.vModel && hasUpdate(name)) {
      issue(`not v-model     ${label(name)}the component emits update:${kebabize(name)}, so it works with v-model:${kebabize(name)}`, { section: 'props', op: 'rename', key, newKey: wantedKey })
      key = wantedKey
    }
    if (!Array.isArray(row.row) || row.row.length < 3 || row.row.length > 4) {
      issue(`malformed row   ${label(name)}expected [type, required, default, description], got ${JSON.stringify(row.row)}`)
      return
    }
    const values = row.row.slice()
    const firstColumnIssue = issues.length
    let changed = false
    if (values.length === 3) {
      issue(`malformed row   ${label(name)}no description column`)
      values.push('')
      changed = true
    }
    if (prop.types.length && docsType(values[0]) !== normalizeType(prop.types)) {
      issue(`wrong type      ${label(name)}docs ${JSON.stringify(values[0])}, component ${prop.types.join('|')}`)
      values[0] = docsTypeValue(prop)
      changed = true
    }
    if (Boolean(values[1]) !== prop.required) {
      issue(`wrong required  ${label(name)}docs ${JSON.stringify(values[1])}, component ${prop.required}`)
      values[1] = prop.required
      changed = true
    }
    if (prop.default.key !== null && normalizeDocsDefault(values[2]) !== prop.default.key) {
      issue(`wrong default   ${label(name)}docs ${JSON.stringify(values[2])}, component ${prop.default.display}`)
      values[2] = docsDefaultValue(prop)
      changed = true
    }
    if (changed) {
      // one edit per row, shared by all its column findings
      const rowFix = { section: 'props', op: 'set', key, value: values }
      issues.slice(firstColumnIssue).forEach(item => {
        item.fix = rowFix
      })
    }
    if (row.vModel && !hasUpdate(name)) {
      issue(`v-model         ${label(name)}documented as v-model, but the component never emits update:${kebabize(name)}`)
    }
  })

  missing.filter(name => !renames.some(pair => pair.name === name)).forEach(name => {
    const prop = component.props[name]
    issue(`missing prop    ${kebabize(name)}`, {
      section: 'props',
      op: 'add',
      key: hasUpdate(name) ? vModelKey(name) : kebabize(name),
      vModel: hasUpdate(name),
      sortName: kebabize(name),
      value: [docsTypeValue(prop), prop.required, prop.default.key === null ? 'undefined' : docsDefaultValue(prop), '']
    })
  })

  const documentedEvents = Object.keys(block.events || {}).filter(event => event !== 'default')
  component.events.filter(event => !documentedEvents.some(other => eventKey(other) === eventKey(event))).forEach(event => {
    const propName = /^update:/.test(event) ? findProp(camelize(event.replace(/^update:/, ''))) : null
    const value = propName
      ? [docsTypeValue(component.props[propName]), `Emitted on updating the <code>v-model:${kebabize(propName)}</code>`]
      : ['', '']
    issue(`missing event   ${event}`, { section: 'events', op: 'add', key: event, value })
  })
  // documented event bus events (this.$emitter.on/emit, also through a local emitter variable) are fine too
  documentedEvents.filter(event => !component.events.concat(component.busEvents).some(other => eventKey(other) === eventKey(event))).forEach(event => {
    issue(`extra event     ${event}`)
  })

  const documentedSlots = Object.keys(block.slots || {})
  component.slots.filter(slot => slot !== '[dynamic]' && !documentedSlots.includes(slot)).forEach(slot => {
    issue(`missing slot    ${slot}`, { section: 'slots', op: 'add', key: slot, value: [slot === 'default' ? 'The default Vue slot' : ''] })
  })
  // with a dynamic slot name, any documented slot may exist
  if (!component.slots.includes('[dynamic]')) {
    documentedSlots.filter(slot => !component.slots.includes(slot)).forEach(slot => {
      issue(`extra slot      ${slot}`)
    })
  }

  Object.keys(block.methods || {}).map(method => method.replace(/\(.*$/, '').trim())
    .filter(method => !component.methods.includes(method))
    .forEach(method => {
      issue(`extra method    ${method}()   documented, but the component has no such method`)
    })

  return issues
}

// --- editing the docs JSON as text: only the changed sections are rewritten, one entry per line, unchanged values kept as they are

function skipString (text, i) {
  i++
  while (text[i] !== '"') {
    i += text[i] === '\\' ? 2 : 1
  }
  return i + 1
}

function skipValue (text, i) {
  if (text[i] === '"') {
    return skipString(text, i)
  }
  if (text[i] === '{' || text[i] === '[') {
    let depth = 0
    while (i < text.length) {
      if (text[i] === '"') {
        i = skipString(text, i)
        continue
      }
      if (text[i] === '{' || text[i] === '[') depth++
      if (text[i] === '}' || text[i] === ']') depth--
      i++
      if (depth === 0) return i
    }
    throw new Error('unbalanced JSON')
  }
  while (i < text.length && !/[\s,}\]]/.test(text[i])) i++
  return i
}

// the direct entries of the JSON object starting at text[open] === '{': [{ key, keyStart, keyEnd, valueStart, valueEnd }]
function scanObject (text, open) {
  const entries = []
  let i = open + 1
  while (true) {
    while (/[\s,]/.test(text[i])) i++
    if (text[i] === '}') {
      return { entries, close: i }
    }
    const keyStart = i
    const keyEnd = skipString(text, i)
    i = keyEnd
    while (/[\s:]/.test(text[i])) i++
    const valueStart = i
    const valueEnd = skipValue(text, i)
    entries.push({ key: JSON.parse(text.slice(keyStart, keyEnd)), keyStart, keyEnd, valueStart, valueEnd })
    i = valueEnd
  }
}

function findSection (text, tag, section) {
  const documentation = scanObject(text, text.indexOf('{')).entries.find(entry => entry.key === 'documentation')
  const block = documentation && scanObject(text, documentation.valueStart).entries.find(entry => entry.key === tag)
  return block && scanObject(text, block.valueStart).entries.find(entry => entry.key === section)
}

const serializeRow = values => `[${values.map(value => JSON.stringify(value)).join(', ')}]`

// applies a block's fixes of one section; returns the new text, or null when the section can't be edited
function applySectionFixes (text, tag, section, fixes) {
  const entry = findSection(text, tag, section)
  if (!entry || text[entry.valueStart] !== '{') {
    return null
  }
  const lineStart = text.lastIndexOf('\n', entry.keyStart) + 1
  const indent = text.slice(lineStart, entry.keyStart).match(/^\s*/)[0]
  const items = scanObject(text, entry.valueStart).entries.map(item => ({
    key: item.key,
    keyText: text.slice(item.keyStart, item.keyEnd),
    valueText: text.slice(item.valueStart, item.valueEnd)
  }))
  const find = key => items.find(item => item.key === key)
  fixes.filter(fix => fix.op === 'rename').forEach(fix => {
    const item = find(fix.key)
    if (item) {
      item.key = fix.newKey
      item.keyText = JSON.stringify(fix.newKey)
    }
  })
  fixes.filter(fix => fix.op === 'set').forEach(fix => {
    const item = find(fix.key)
    if (item) {
      item.valueText = serializeRow(fix.value)
    }
  })
  fixes.filter(fix => fix.op === 'add' && !find(fix.key)).forEach(fix => {
    const item = { key: fix.key, keyText: JSON.stringify(fix.key), valueText: serializeRow(fix.value) }
    if (section !== 'props') {
      items.push(item)
      return
    }
    // props: v-model rows first, then alphabetically
    const isVModel = other => /v-model/.test(other.key)
    const sortName = other => stripTags(other.key).replace(/^v-model:/, '')
    const index = fix.vModel
      ? items.filter(isVModel).length
      : items.findIndex(other => !isVModel(other) && sortName(other) > fix.sortName)
    items.splice(index < 0 ? items.length : index, 0, item)
  })
  const body = items.length
    ? `{\n${items.map(item => `${indent}  ${item.keyText}: ${item.valueText}`).join(',\n')}\n${indent}}`
    : '{}'
  return text.slice(0, entry.valueStart) + body + text.slice(entry.valueEnd)
}

// writes the fixes of every result; returns { applied, skipped } counts
function applyFixes (results) {
  let applied = 0
  let skipped = 0
  const byFile = {}
  results.filter(result => result.file).forEach(result => {
    // a row edit can be shared by several findings
    const fixes = [...new Set(result.issues.map(item => item.fix).filter(Boolean))]
    if (fixes.length) {
      byFile[result.file] = (byFile[result.file] || []).concat({ tag: result.component.tag, fixes })
    }
  })
  Object.keys(byFile).forEach(file => {
    const absolute = path.join(root, file)
    let text = fs.readFileSync(absolute, 'utf8')
    byFile[file].forEach(({ tag, fixes }) => {
      ['props', 'events', 'slots'].forEach(section => {
        const sectionFixes = fixes.filter(fix => fix.section === section)
        if (!sectionFixes.length) {
          return
        }
        const updated = applySectionFixes(text, tag, section, sectionFixes)
        if (updated === null) {
          console.log(chalk.yellow(`! ${file} <${tag}>: no "${section}" object, ${sectionFixes.length} fix(es) skipped`))
          skipped += sectionFixes.length
          return
        }
        text = updated
        applied += sectionFixes.length
      })
    })
    // never write a file that stopped being valid JSON
    JSON.parse(text)
    fs.writeFileSync(absolute, text)
  })
  return { applied, skipped }
}

function check () {
  const docs = readDocs()
  const components = installedComponents().map(c => readComponent(c.vueFile))
  const tags = components.map(component => component.tag)
  const results = components.map(component => {
    const entries = docs[component.tag] || []
    if (!entries.length) {
      return { component, file: null, issues: [{ message: 'no documentation block in any public/data/pages/**.json', fix: null }] }
    }
    const issues = entries.length > 1 ? [{ message: `documented on several pages: ${entries.map(entry => entry.file).join(', ')}`, fix: null }] : []
    return { component, file: entries[0].file, issues: issues.concat(compare(component, entries[0].block)) }
  })
  const unknown = Object.keys(docs).filter(tag => tag.startsWith('bc-') && !tags.includes(tag))
  return { docs, components, results, unknown }
}

function report ({ docs, components, results, unknown }) {
  results
    .slice()
    .sort((a, b) => String(a.file || '~').localeCompare(String(b.file || '~')) || a.component.tag.localeCompare(b.component.tag))
    .forEach(({ component, file, issues }) => {
      const where = `${file || component.file}  <${component.tag}>`
      if (!issues.length) {
        const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
        console.log(chalk.green('✓ ') + chalk.dim(`${where}  ${count(Object.keys(component.props).length, 'prop')}, ${count(component.events.length, 'event')}, ${count(component.slots.length, 'slot')}`))
        return
      }
      console.log(chalk.red('✗ ') + where)
      issues.forEach(item => console.log(`    ${item.fix ? item.message : chalk.dim(`${item.message}  (manual)`)}`))
    })
  unknown.forEach(tag => {
    console.log(chalk.red('✗ ') + `${docs[tag].map(entry => entry.file).join(', ')}  <${tag}>`)
    console.log(chalk.dim('    documented, but no installed component has this name  (manual)'))
  })
  const failing = results.filter(result => result.issues.length).length
  const undocumented = results.filter(result => !result.file).length
  console.log('')
  console.log(`${components.length} components: ${components.length - failing} match their docs, ${failing - undocumented} with differences, ${undocumented} without docs${unknown.length ? `, ${unknown.length} docs block(s) for unknown components` : ''}`)
}

const countFixes = results => results.reduce((sum, result) => sum + result.issues.filter(item => item.fix).length, 0)

function fix (state) {
  const { applied, skipped } = applyFixes(state.results)
  const after = check()
  const remaining = after.results.reduce((sum, result) => sum + result.issues.length, 0) + after.unknown.length
  console.log('')
  console.log(chalk.green(`✓ ${applied} fix(es) applied${skipped ? `, ${skipped} skipped` : ''}.`) + ' New rows have an empty description: fill them in, and review the changes with git diff.')
  console.log(`${remaining} finding(s) left for manual review: run npm run bcq:docs-check to see them.`)
}

function run () {
  const state = check()
  report(state)
  const fixable = countFixes(state.results)
  if (!fixable) {
    return Promise.resolve()
  }
  if (process.argv.includes('--fix')) {
    fix(state)
    return Promise.resolve()
  }
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    console.log(`${fixable} of these can be fixed automatically: npm run bcq:docs-fix`)
    return Promise.resolve()
  }
  const { confirm } = require('@inquirer/prompts')
  console.log('')
  return confirm({ message: `Fix ${fixable} finding(s) in the docs JSON now? (the ones not marked "manual")`, default: false })
    .then(answer => {
      if (answer) {
        fix(state)
      }
    })
    .catch(err => {
      // Ctrl+C
      if (err && err.name === 'ExitPromptError') {
        return
      }
      throw err
    })
}

run().catch(err => {
  console.error(chalk.red(`✗ ${err.message}`))
  process.exitCode = 1
})
