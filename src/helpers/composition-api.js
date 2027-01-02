// turns a code sample written with the Options API into the same one with the Composition API (<script setup>), for the
// switch over the code samples. It edits the source in place (acorn only tells where things are), so comments and
// formatting stay. What it doesn't know gives null, never a wrong sample: docs/architecture/composition-samples.md
import { parse } from 'acorn'

const LIBRARY = '@martin.ivanov.brandcompete/bcq-ui'
const SCRIPT = /<script>\n([\s\S]*?)<\/script>/
const HOOKS = {
  beforeMount: 'onBeforeMount',
  mounted: 'onMounted',
  beforeUpdate: 'onBeforeUpdate',
  updated: 'onUpdated',
  beforeUnmount: 'onBeforeUnmount',
  unmounted: 'onUnmounted'
}
// this.$x -> a constant from a function call
const SERVICES = {
  $bcq: { name: 'bcq', use: 'useBcq', from: LIBRARY },
  $emitter: { name: 'emitter', use: 'useEmitter', from: LIBRARY }
}
const RESERVED = ['arguments', 'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default', 'delete', 'do', 'else', 'enum', 'eval', 'export', 'extends', 'false', 'finally', 'for', 'function', 'if', 'implements', 'import', 'in', 'instanceof', 'interface', 'let', 'new', 'null', 'package', 'private', 'protected', 'public', 'return', 'static', 'super', 'switch', 'this', 'throw', 'true', 'try', 'typeof', 'var', 'void', 'while', 'with', 'yield']

class Unsupported extends Error {}

const fail = reason => {
  throw new Unsupported(reason)
}

const isFunction = node => /Function/.test(node.type)
const children = node => Object.keys(node).flatMap(key => node[key]).filter(child => child && typeof child.type === 'string')
const upperFirst = text => text.charAt(0).toUpperCase() + text.slice(1)

// the names a pattern (a parameter, a declared variable) binds
const boundNames = pattern => {
  if (!pattern) {
    return []
  }
  switch (pattern.type) {
    case 'Identifier':
      return [pattern.name]
    case 'ObjectPattern':
      return pattern.properties.flatMap(property => boundNames(property.value || property.argument))
    case 'ArrayPattern':
      return pattern.elements.flatMap(boundNames)
    case 'AssignmentPattern':
      return boundNames(pattern.left)
    case 'RestElement':
      return boundNames(pattern.argument)
    default:
      return []
  }
}

const declaredNames = statement => {
  if (statement.type === 'VariableDeclaration') {
    return statement.declarations.flatMap(declaration => boundNames(declaration.id))
  }
  return ['FunctionDeclaration', 'ClassDeclaration'].includes(statement.type) ? [statement.id.name] : []
}

// the names declared right in a scope-making node (var is not used in the samples, so blocks are all there is)
const scopeNames = node => {
  if (isFunction(node)) {
    return [...node.params.flatMap(boundNames), ...(node.type === 'FunctionExpression' && node.id ? [node.id.name] : [])]
  }
  if (node.type === 'BlockStatement' || node.type === 'Program') {
    return node.body.flatMap(declaredNames)
  }
  if (['ForStatement', 'ForOfStatement', 'ForInStatement'].includes(node.type)) {
    const head = node.init || node.left
    return head && head.type === 'VariableDeclaration' ? declaredNames(head) : []
  }
  return node.type === 'CatchClause' ? boundNames(node.param) : []
}

// calls visit(node, { parent, scopes }) for every node; functions with a `this` of their own are marked by ownThis
const walk = (node, visit, context = { parent: null, scopes: [], ownThis: false }) => {
  const names = scopeNames(node)
  const scopes = names.length ? [...context.scopes, { node, names }] : context.scopes
  visit(node, { ...context, scopes })
  children(node).forEach(child => {
    const ownThis = context.ownThis || (['FunctionExpression', 'FunctionDeclaration'].includes(child.type) && !context.component?.has(child))
    walk(child, visit, { ...context, parent: node, scopes, ownThis })
  })
}

// an identifier that refers to a variable (not a property's name)
const isReference = (node, parent) => {
  if (node.type !== 'Identifier' || !parent) {
    return false
  }
  if (parent.type === 'MemberExpression') {
    return parent.object === node || parent.computed
  }
  if (['Property', 'MethodDefinition', 'PropertyDefinition'].includes(parent.type)) {
    return parent.value === node || parent.computed || parent.shorthand
  }
  return !['LabeledStatement', 'BreakStatement', 'ContinueStatement', 'ImportSpecifier', 'ImportDefaultSpecifier', 'ImportNamespaceSpecifier'].includes(parent.type)
}

// elementRefs: the names of the template's ref="..." attributes
function convertScript (source, elementRefs = []) {
  const comments = []
  const program = parse(source, { ecmaVersion: 'latest', sourceType: 'module', onComment: comments })
  const exported = program.body.find(node => node.type === 'ExportDefaultDeclaration')
  if (!exported || exported.declaration.type !== 'ObjectExpression') {
    fail('no component object')
  }

  // 1. the component's parts
  const options = {}
  exported.declaration.properties.forEach(property => {
    if (property.type !== 'Property' || property.computed) {
      fail('a spread or computed option')
    }
    options[property.key.name] = property
  })
  const unknown = Object.keys(options).filter(name => !['name', 'props', 'data', 'computed', 'methods', 'watch', ...Object.keys(HOOKS)].includes(name))
  if (unknown.length) {
    fail(`option ${unknown.join(', ')}`)
  }
  const entries = name => {
    if (!options[name]) {
      return []
    }
    const properties = options[name].value.properties
    if (!properties || properties.some(property => property.type !== 'Property' || property.computed || property.key.type !== 'Identifier')) {
      fail(`${name} with a spread or computed name`)
    }
    return properties
  }
  const propEntries = entries('props')
  const computedEntries = entries('computed')
  const methodEntries = entries('methods')
  const watchEntries = entries('watch')
  let dataBody = []
  let dataObject = null
  if (options.data) {
    const data = options.data.value
    dataObject = data.body
    if (data.params.length) {
      fail('data with a parameter')
    }
    if (dataObject.type === 'BlockStatement') {
      const last = dataObject.body.at(-1)
      if (!last || last.type !== 'ReturnStatement') {
        fail('data without a return at its end')
      }
      dataBody = dataObject.body.slice(0, -1)
      dataObject = last.argument
    }
    if (!dataObject || dataObject.type !== 'ObjectExpression' || dataObject.properties.some(property => property.type !== 'Property' || property.computed || property.kind !== 'init' || property.key.type !== 'Identifier')) {
      fail('data that is not a plain object')
    }
  }
  const dataEntries = dataObject ? dataObject.properties : []

  // 2. what this.x is: a ref (.value) or a function
  const members = new Map()
  const add = (property, kind) => {
    const name = property.key.name
    if (RESERVED.includes(name)) {
      fail(`a member called ${name}`)
    }
    members.set(name, kind)
  }
  propEntries.forEach(property => add(property, 'prop'))
  dataEntries.forEach(property => add(property, 'ref'))
  computedEntries.forEach(property => add(property, 'ref'))
  methodEntries.forEach(property => add(property, 'function'))

  // the functions whose `this` is the component
  const component = new Set([options.data, ...Object.keys(HOOKS).map(name => options[name]), ...methodEntries, ...computedEntries, ...watchEntries].filter(Boolean).flatMap(({ value }) => {
    return value.type === 'ObjectExpression' ? value.properties.map(property => property.value) : value
  }))

  const moduleNames = new Set(program.body.flatMap(node => node.type === 'ImportDeclaration' ? node.specifiers.map(specifier => specifier.local.name) : declaredNames(node)))
  // data()'s own variables move to the top level; one returned under its own name becomes the ref itself
  const dataLocals = new Set(dataBody.flatMap(declaredNames))
  const returned = new Set(dataEntries.filter(property => property.value.type === 'Identifier' && property.value.name === property.key.name && dataLocals.has(property.key.name)).map(property => property.key.name))
  members.forEach((kind, name) => {
    const method = methodEntries.find(property => property.key.name === name)
    const imported = method && method.shorthand && moduleNames.has(name)
    if ((moduleNames.has(name) && !imported) || (dataLocals.has(name) && !returned.has(name))) {
      fail(`${name} is declared twice`)
    }
  })
  dataLocals.forEach(name => {
    if (moduleNames.has(name)) {
      fail(`${name} is declared twice`)
    }
  })

  // 3. the edits: [start, end, text]
  const edits = []
  const taken = new Set([...moduleNames, ...dataLocals, ...members.keys()])
  walk(program, node => {
    if (node.type === 'Identifier') {
      taken.add(node.name)
    }
  })
  const freeName = (wanted, suffix) => {
    let name = taken.has(wanted) ? `${wanted}${suffix}` : wanted
    while (taken.has(name)) {
      name += suffix
    }
    taken.add(name)
    return name
  }
  const services = new Map()
  const templateRefs = new Map()
  const plain = new Map()
  const imports = { vue: new Set(), [LIBRARY]: new Set() }
  const service = key => {
    const { name, use, from } = SERVICES[key]
    if (!services.has(key)) {
      services.set(key, { name: freeName(name, 'Api'), use })
      imports[from].add(use)
    }
    return services.get(key).name
  }
  const templateRef = key => {
    if (!templateRefs.has(key)) {
      // never the name of a local variable or member
      templateRefs.set(key, freeName(key, 'Ref'))
      imports.vue.add('useTemplateRef')
    }
    return templateRefs.get(key)
  }
  // ref="orders" next to data called orders: in <script setup> the element would overwrite the data, so it is renamed
  const renamedRefs = new Map()
  elementRefs.filter(name => taken.has(name) && (members.has(name) || moduleNames.has(name) || dataLocals.has(name))).forEach(name => {
    renamedRefs.set(name, freeName(name, 'Element'))
  })
  let instance = null
  let props = null

  // local variables with the name of something this.x now refers to as x: renamed
  const renames = new Map()
  const makeRoom = (name, scopes) => {
    scopes.filter(scope => scope.node.type !== 'Program' && scope.names.includes(name) && !(dataLocals.has(name) && scope.node === options.data?.value.body)).forEach(scope => {
      if (!renames.has(scope.node)) {
        renames.set(scope.node, new Map())
      }
      if (!renames.get(scope.node).has(name)) {
        renames.get(scope.node).set(name, freeName(`new${upperFirst(name)}`, 'Value'))
      }
    })
  }

  const handled = new Set()
  walk(exported.declaration, (node, { parent, scopes, ownThis }) => {
    if (ownThis) {
      return
    }
    if (node.type === 'MemberExpression' && node.object.type === 'ThisExpression') {
      if (node.computed) {
        fail('this[...]')
      }
      handled.add(node.object)
      const name = node.property.name
      if (SERVICES[name]) {
        edits.push([node.start, node.end, service(name)])
      } else if (name === '$refs') {
        if (parent.type !== 'MemberExpression' || parent.computed || parent.object !== node) {
          fail('$refs without a name')
        }
        const key = parent.property.name
        const local = templateRef(key)
        makeRoom(local, scopes)
        edits.push([node.start, parent.end, `${local}.value`])
      } else if (name === '$nextTick') {
        imports.vue.add('nextTick')
        edits.push([node.start, node.end, 'nextTick'])
      } else if (name === '$parent') {
        instance = instance || freeName('instance', 'Value')
        imports.vue.add('getCurrentInstance')
        edits.push([node.start, node.end, `${instance}.proxy.$parent`])
      } else if (name.startsWith('$')) {
        fail(`this.${name}`)
      } else {
        if (!members.has(name)) {
          // set on the component without being in data: not reactive, a plain variable
          plain.set(name, true)
          members.set(name, 'plain')
          if (moduleNames.has(name) || dataLocals.has(name) || RESERVED.includes(name)) {
            fail(`${name} is declared twice`)
          }
        }
        if (members.get(name) === 'prop') {
          props = props || freeName('props', 'Value')
          edits.push([node.start, node.end, `${props}.${name}`])
          return
        }
        makeRoom(name, scopes)
        edits.push([node.start, node.end, members.get(name) === 'ref' ? `${name}.value` : name])
      }
    }
  }, { parent: null, scopes: [], ownThis: false, component })
  walk(exported.declaration, (node, { ownThis }) => {
    if (node.type === 'ThisExpression' && !ownThis && !handled.has(node)) {
      fail('this on its own')
    }
  }, { parent: null, scopes: [], ownThis: false, component })

  // 4. plain names: renamed local variables, data()'s returned variables (now refs), and globals that a member now hides
  walk(program, (node, { parent, scopes }) => {
    if (node.type !== 'Identifier' || (!isReference(node, parent) && !(parent && parent.type === 'Property' && parent.shorthand && parent.value === node))) {
      return
    }
    // { a } has the name twice, as key and value: only the value counts
    if (parent.type === 'Property' && parent.shorthand && parent.key === node && parent.value !== node && parent.value.type !== 'AssignmentPattern') {
      return
    }
    const scope = [...scopes].reverse().find(({ names }) => names.includes(node.name))
    const replace = text => {
      const isShorthand = parent.type === 'Property' && parent.shorthand
      const edit = [node.start, node.end, isShorthand ? `${node.name}: ${text}` : text]
      if (!edits.some(([start]) => start === edit[0])) {
        edits.push(edit)
      }
    }
    if (scope && renames.get(scope.node)?.has(node.name)) {
      replace(renames.get(scope.node).get(node.name))
    } else if (scope && returned.has(node.name) && scope.node === options.data.value.body && !(parent.type === 'VariableDeclarator' && parent.id === node)) {
      replace(`${node.name}.value`)
    } else if (!scope && members.has(node.name) && !moduleNames.has(node.name) && members.get(node.name) !== 'prop' && !dataEntries.concat(methodEntries, computedEntries, watchEntries).includes(parent)) {
      replace(`window.${node.name}`)
    }
  })

  // 5. printing: pieces of the source with the edits applied, moved to the left
  const templates = []
  walk(program, node => {
    if (node.type === 'TemplateElement') {
      templates.push([node.start, node.end])
    }
  })
  const lineStart = index => source.lastIndexOf('\n', index - 1) + 1
  const indentAt = index => source.slice(lineStart(index)).match(/^ */)[0].length
  const print = (start, end, indent = indentAt(start)) => {
    const inside = edits.filter(edit => edit[0] >= start && edit[1] <= end).sort((a, b) => a[0] - b[0])
    let text = ''
    let index = start
    // the text up to `to`, every new line `indent` spaces shorter, except inside template literals
    const copy = to => {
      while (index < to) {
        const line = source.indexOf('\n', index)
        if (line === -1 || line >= to) {
          text += source.slice(index, to)
          index = to
        } else {
          text += source.slice(index, line + 1)
          index = line + 1
          if (!templates.some(([from, until]) => line >= from && line < until)) {
            const spaces = source.slice(index).match(/^ */)[0].length
            index += Math.min(indent, spaces, to - index)
          }
        }
      }
    }
    inside.forEach(([from, until, replacement]) => {
      copy(from)
      text += replacement
      index = until
    })
    copy(end)
    return text
  }

  // the comments above a list's items and at the end of their lines
  const notes = (items, start, end) => {
    const own = comments.filter(comment => comment.start >= start && comment.end <= end && !items.some(item => comment.start >= item.start && comment.end <= item.end))
    const result = items.map(() => ({ before: [], after: '' }))
    const rest = []
    own.forEach(comment => {
      const text = print(comment.start, comment.end)
      const previous = items.findLastIndex(item => item.end <= comment.start)
      if (previous > -1 && !source.slice(items[previous].end, comment.start).includes('\n')) {
        result[previous].after = ` ${text}`
        return
      }
      const next = items.findIndex(item => item.start >= comment.end)
      next > -1 ? result[next].before.push(text) : rest.push(text)
    })
    return { items: result, rest }
  }
  const withNotes = (note, text) => [...note.before, `${text}${note.after}`].join('\n')
  const listNotes = (property, list) => notes(list, property.value.start, property.value.end)

  const params = fn => fn.params.length ? print(fn.params[0].start, fn.params.at(-1).end) : ''
  const asyncMark = fn => fn.async ? 'async ' : ''
  const block = fn => print(fn.body.start, fn.body.end)
  const arrow = fn => `${asyncMark(fn)}(${params(fn)}) => ${block(fn)}`
  const functionOf = property => isFunction(property.value) ? property.value : fail(`${property.key.name} is not a function`)

  const sections = []
  const section = (lines, separator = '\n') => {
    if (lines.length) {
      sections.push(lines.join(separator))
    }
  }

  if (propEntries.length) {
    const value = options.props.value
    section([`${props ? `const ${props} = ` : ''}defineProps(${print(value.start, value.end)})`])
  }

  const head = []
  if (instance) {
    head.push(`const ${instance} = getCurrentInstance()`)
  }
  services.forEach(({ name, use }) => head.push(`const ${name} = ${use}()`))
  templateRefs.forEach((name, key) => head.push(`const ${name} = useTemplateRef('${renamedRefs.get(key) || key}')`))
  section(head)

  if (dataObject) {
    const data = options.data.value
    const inBody = notes(data.body.type === 'BlockStatement' ? data.body.body : [], data.body.start, data.body.type === 'BlockStatement' ? data.body.end : data.body.start)
    const statements = dataBody.map((statement, index) => {
      const declaration = statement.type === 'VariableDeclaration' && statement.declarations.length === 1 ? statement.declarations[0] : null
      const isRef = declaration && declaration.id.type === 'Identifier' && returned.has(declaration.id.name)
      if (!isRef && declaredNames(statement).some(name => returned.has(name))) {
        fail('a returned variable declared with others')
      }
      return withNotes(inBody.items[index], isRef
        ? `const ${declaration.id.name} = ref(${declaration.init ? print(declaration.init.start, declaration.init.end) : ''})`
        : print(statement.start, statement.end))
    })
    section([...statements, ...(inBody.items[dataBody.length]?.before || [])])
    const list = notes(dataEntries, dataObject.start, dataObject.end)
    section([...dataEntries.flatMap((property, index) => {
      if (returned.has(property.key.name)) {
        return list.items[index].before
      }
      const value = property.method ? `function (${params(property.value)}) ${block(property.value)}` : print(property.value.start, property.value.end, indentAt(property.start))
      return withNotes(list.items[index], `const ${property.key.name} = ref(${value})`)
    }), ...list.rest])
    if (dataEntries.length) {
      imports.vue.add('ref')
    }
  }
  if (plain.size) {
    section([...plain.keys()].map(name => `let ${name}`))
  }

  if (computedEntries.length) {
    imports.vue.add('computed')
    const list = listNotes(options.computed, computedEntries)
    section([...computedEntries.map((property, index) => {
      const value = property.value
      let text = null
      if (value.type === 'ObjectExpression') {
        text = print(value.start, value.end)
      } else {
        const fn = functionOf(property)
        if (fn.params.length) {
          fail('computed with a parameter')
        }
        const only = fn.body.type === 'BlockStatement' && fn.body.body.length === 1 ? fn.body.body[0] : null
        const quiet = !comments.some(comment => comment.start > fn.body.start && comment.end < (only ? only.start : fn.body.end)) && !comments.some(comment => only && comment.start >= only.end && comment.end < fn.body.end)
        if (only && only.type === 'ReturnStatement' && only.argument && quiet) {
          const result = print(only.argument.start, only.argument.end, indentAt(only.start))
          text = `() => ${result.startsWith('{') ? `(${result})` : result}`
        } else {
          text = arrow(fn)
        }
      }
      return withNotes(list.items[index], `const ${property.key.name} = computed(${text})`)
    }), ...list.rest])
  }

  if (methodEntries.length) {
    const list = listNotes(options.methods, methodEntries)
    section([...methodEntries.flatMap((property, index) => {
      const name = property.key.name
      const value = property.value
      if (property.shorthand) {
        // an import: the template can use it as it is
        return moduleNames.has(name) ? list.items[index].before : fail(`${name} is unknown`)
      }
      const text = value.type === 'FunctionExpression'
        ? `${asyncMark(value)}function${value.generator ? ' *' : ''} ${name} (${params(value)}) ${block(value)}`
        : `const ${name} = ${print(value.start, value.end, indentAt(property.start))}`
      return withNotes(list.items[index], text)
    }), ...list.rest], '\n\n')
  }

  if (watchEntries.length) {
    imports.vue.add('watch')
    const list = listNotes(options.watch, watchEntries)
    section([...watchEntries.map((property, index) => {
      if (members.get(property.key.name) !== 'ref') {
        fail('a watcher of something else than data or computed')
      }
      return withNotes(list.items[index], `watch(${property.key.name}, ${arrow(functionOf(property))})`)
    }), ...list.rest], '\n\n')
  }

  Object.keys(HOOKS).filter(name => options[name]).forEach(name => {
    imports.vue.add(HOOKS[name])
    section([`${HOOKS[name]}(${arrow(functionOf(options[name]))})`])
  })

  // the comments between the options, above the sections (rare: kept together at the top)
  const between = notes(exported.declaration.properties, exported.declaration.start, exported.declaration.end)
  const loose = [...between.items.flatMap(item => [...item.before, ...(item.after ? [item.after.trim()] : [])]), ...between.rest]
  if (loose.length) {
    sections.unshift(loose.join('\n'))
  }

  // 6. the imports, merged into the sample's own, and the rest of the script
  const importNodes = program.body.filter(node => node.type === 'ImportDeclaration')
  const missing = []
  Object.keys(imports).forEach(from => {
    const names = [...imports[from]].sort()
    if (!names.length) {
      return
    }
    const node = importNodes.find(item => item.source.value === from && !item.specifiers.some(specifier => specifier.type === 'ImportNamespaceSpecifier'))
    if (!node) {
      names.forEach(name => {
        if (moduleNames.has(name) || members.has(name)) {
          fail(`${name} is declared twice`)
        }
      })
      missing.push(`import { ${names.join(', ')} } from '${from}'\n`)
      return
    }
    const own = node.specifiers.filter(specifier => specifier.type === 'ImportSpecifier')
    const first = node.specifiers.find(specifier => specifier.type === 'ImportDefaultSpecifier')
    const all = [...new Set([...own.map(specifier => source.slice(specifier.start, specifier.end)), ...names])]
      .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))
    edits.push([node.start, node.end, `import ${first ? `${first.local.name}, ` : ''}{ ${all.join(', ')} } from '${from}'`])
  })
  let before = print(0, exported.start, 0)
  const after = print(exported.end, source.length, 0).trim()
  if (missing.length) {
    before = `${missing.join('')}${importNodes.length || !before.trim() ? '' : '\n'}${before}`
  }
  const result = [before.trim(), ...sections, after].filter(Boolean).join('\n\n')
  return { script: result ? `${result}\n` : '', renamedRefs }
}

// comments in the samples that name this.x
const rewriteComments = text => text
  .replace(/(<!--[\s\S]*?-->|^\s*\/\/.*$)/gm, comment => comment
    .replace(/this\.\$refs\.(\w+)/g, '$1.value')
    .replace(/this\.\$bcq\b/g, 'useBcq()')
    .replace(/this\.\$emitter\b/g, 'useEmitter()')
    .replace(/this\.axios\b/g, 'axios'))

// whether a sample has something to convert, without loading the parser
export const hasOptionsApi = code => /^export default \{$/m.test(code || '')

// the sample with the Composition API: a .vue file, a piece of one with a <script>, or only the script; null when it
// can't be converted
export function toCompositionApi (code) {
  try {
    const script = code.match(SCRIPT)
    if (script) {
      const markup = code.replace(SCRIPT, '')
      const { script: converted, renamedRefs } = convertScript(script[1], [...markup.matchAll(/\sref="(\w+)"/g)].map(match => match[1]))
      let text = code.slice(0, script.index)
      const after = code.slice(script.index + script[0].length)
      renamedRefs.forEach((name, key) => {
        text = text.replace(new RegExp(`(\\sref="|\\$refs\\.)${key}\\b`, 'g'), (match, before) => before + name)
      })
      // nothing but a name in the script: the markup is the whole component
      text = converted ? `${text}<script setup>\n${converted}</script>${after}` : `${(text + after.trimStart()).trimEnd()}\n`
      return rewriteComments(text)
    }
    return hasOptionsApi(code) && !code.includes('<script') ? rewriteComments(`// in <script setup>\n${convertScript(code).script}`) : null
  } catch (error) {
    if (error instanceof Unsupported || error instanceof SyntaxError) {
      toCompositionApi.reason = error.message
      return null
    }
    throw error
  }
}
