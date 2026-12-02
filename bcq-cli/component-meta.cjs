/*
 * Shared by bcq-cli/types.cjs and bcq-cli/docs-check.cjs: finds the components installed by the library
 * and reads the options of their .vue files (as Babel AST nodes, nothing is executed).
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
  localMixins
}
