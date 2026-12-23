// check_template: compares the bc-* components in a template (or a whole .vue file) with the props and events of the
// installed library (web-types.json), catching what assistants most often get wrong: invented components, props and
// events, and the plain v-model, which the library's components don't support (they bind v-model:<prop>).
import { parse } from '@vue/compiler-dom'
import { toKebab } from './library.js'
import { didYouMean, suggest } from './suggest.js'

// @vue/compiler-core's node and prop types
const ELEMENT = 1
const ATTRIBUTE = 6
const DIRECTIVE = 7

// attributes any element takes: they fall through to the component's root element
const GLOBAL_ATTRIBUTES = new Set([
  'accesskey', 'autocapitalize', 'autofocus', 'class', 'contenteditable', 'dir', 'draggable', 'enterkeyhint', 'hidden',
  'id', 'inert', 'inputmode', 'is', 'itemprop', 'key', 'lang', 'nonce', 'part', 'popover', 'ref', 'role', 'slot',
  'spellcheck', 'style', 'tabindex', 'title', 'translate'
])
// common attributes of form fields, links and media, which also fall through
const ELEMENT_ATTRIBUTES = new Set([
  'accept', 'action', 'alt', 'autocomplete', 'download', 'for', 'form', 'href', 'hreflang', 'loading', 'maxlength',
  'method', 'minlength', 'multiple', 'pattern', 'placeholder', 'rel', 'required', 'src', 'srcset', 'target', 'type'
])
// DOM events a component's root element fires: listening to them on a component is fine
const DOM_EVENTS = new Set([
  'abort', 'animationend', 'animationiteration', 'animationstart', 'auxclick', 'beforeinput', 'blur', 'change', 'click',
  'compositionend', 'compositionstart', 'contextmenu', 'copy', 'cut', 'dblclick', 'drag', 'dragend', 'dragenter',
  'dragleave', 'dragover', 'dragstart', 'drop', 'error', 'focus', 'focusin', 'focusout', 'input', 'invalid', 'keydown',
  'keypress', 'keyup', 'load', 'mousedown', 'mouseenter', 'mouseleave', 'mousemove', 'mouseout', 'mouseover', 'mouseup',
  'paste', 'pointercancel', 'pointerdown', 'pointerenter', 'pointerleave', 'pointermove', 'pointerout', 'pointerover',
  'pointerup', 'reset', 'scroll', 'scrollend', 'select', 'submit', 'toggle', 'touchcancel', 'touchend', 'touchmove',
  'touchstart', 'transitionend', 'transitionstart', 'wheel'
])
// Vue's own directives: everything else (v-tooltip, v-ripple) is a custom directive and not checked here
const BUILT_IN_DIRECTIVES = new Set(['bind', 'on', 'model', 'if', 'else', 'else-if', 'for', 'show', 'html', 'text', 'slot', 'once', 'memo', 'cloak', 'pre'])

const isFallthroughAttribute = name => GLOBAL_ATTRIBUTES.has(name) || ELEMENT_ATTRIBUTES.has(name) || /^(aria|data)-/.test(name)

// the elements of a parsed template, depth first
function walk (node, visit) {
  if (node.type === ELEMENT) {
    visit(node)
  }
  ;(node.children || []).forEach(child => walk(child, visit))
  // v-if branches and v-for are wrapped in other node types after transforms; parse() alone keeps plain children
  ;(node.branches || []).forEach(branch => walk(branch, visit))
}

// a component's tag as the library names it: bc-text-field and BcTextField -> bc-text-field; null for other elements
function libraryTag (tag) {
  if (/^bc-[a-z0-9-]+$/.test(tag)) {
    return tag
  }
  return /^Bc[A-Z]/.test(tag) ? toKebab(tag) : null
}

// the static argument of a directive (`:color`, `@click`, `v-model:value`), or null for none or a dynamic one (`:[name]`)
const staticArg = prop => prop.arg && prop.arg.isStatic ? prop.arg.content : null

export function checkTemplate (lib, code) {
  const problems = []
  const add = (severity, line, message) => problems.push({ severity, line, message })
  let ast
  const parseErrors = []
  try {
    ast = parse(String(code), { onError: error => parseErrors.push(error), comments: false })
  } catch (error) {
    return `The template could not be parsed: ${error.message}`
  }
  // a .vue file: only its <template> (<script> and <style> are text to the parser anyway)
  const roots = ast.children.filter(node => node.type === ELEMENT && node.tag === 'template')
  const tree = roots.length && ast.children.some(node => node.type === ELEMENT && ['script', 'style'].includes(node.tag)) ? { children: roots } : ast
  const tagNames = [...lib.components.keys()]
  let checked = 0

  walk(tree, element => {
    const tag = libraryTag(element.tag)
    if (!tag) {
      return
    }
    const line = element.loc.start.line
    const component = lib.components.get(tag)
    if (!component) {
      add('error', line, `<${element.tag}> is not a Becquerel UI component.${didYouMean(suggest(tag, tagNames))}`)
      return
    }
    checked++
    const propNames = [...component.props.keys()]
    const eventNames = [...component.events.keys()]
    const checkProp = (rawName, propLine, written) => {
      const name = toKebab(rawName)
      if (component.props.has(name) || isFallthroughAttribute(name)) {
        return
      }
      const close = suggest(name, propNames)
      if (close.length) {
        add('error', propLine, `<${tag}> has no prop \`${name}\`${written !== name ? ` (${written})` : ''}.${didYouMean(close)}`)
      } else {
        add('warning', propLine, `<${tag}> has no prop \`${name}\`${written !== name ? ` (${written})` : ''}: it lands on the root element as an HTML attribute.`)
      }
    }
    element.props.forEach(prop => {
      const propLine = prop.loc.start.line
      if (prop.type === ATTRIBUTE) {
        checkProp(prop.name, propLine, prop.name)
        return
      }
      if (prop.type !== DIRECTIVE || !BUILT_IN_DIRECTIVES.has(prop.name)) {
        return
      }
      const arg = staticArg(prop)
      if (prop.name === 'bind' && arg) {
        checkProp(arg, propLine, `:${arg}`)
      } else if (prop.name === 'on' && arg) {
        const event = arg.startsWith('update:') ? `update:${toKebab(arg.slice(7))}` : arg
        if (component.events.has(event) || component.events.has(arg) || DOM_EVENTS.has(arg.toLowerCase())) {
          return
        }
        const known = eventNames.length ? ` Its events: ${eventNames.join(', ')}.` : ' It emits no events of its own.'
        add('error', propLine, `<${tag}> emits no \`${arg}\` event (@${arg}).${didYouMean(suggest(event, eventNames))}${known}`)
      } else if (prop.name === 'model') {
        const twoWay = eventNames.filter(name => name.startsWith('update:')).map(name => `v-model:${name.slice(7)}`)
        if (!prop.arg) {
          const hint = twoWay.length ? ` Use ${twoWay.join(' or ')}.` : ` <${tag}> has no two-way bindings.`
          add('error', propLine, `<${tag}> doesn't support the plain v-model: Becquerel UI binds named props (v-model:<prop>).${hint}`)
          return
        }
        if (!arg) {
          return
        }
        const name = toKebab(arg)
        if (!component.props.has(name)) {
          add('error', propLine, `<${tag}> has no prop \`${name}\` for v-model:${arg}.${didYouMean(suggest(name, twoWay.map(binding => binding.slice(8))))}${twoWay.length ? ` Two-way bindings: ${twoWay.join(', ')}.` : ''}`)
        } else if (!component.events.has(`update:${name}`)) {
          add('warning', propLine, `<${tag}>'s \`${name}\` is one-way (no update:${name} event): v-model:${arg} won't receive changes.${twoWay.length ? ` Two-way bindings: ${twoWay.join(', ')}.` : ''}`)
        }
      }
    })
  })

  problems.sort((a, b) => a.line - b.line)
  const errors = problems.filter(problem => problem.severity === 'error').length
  const warnings = problems.length - errors
  const header = `Checked ${checked} Becquerel UI component tag${checked === 1 ? '' : 's'} against ${lib.source}: ` +
    (problems.length ? `${errors} error${errors === 1 ? '' : 's'}, ${warnings} warning${warnings === 1 ? '' : 's'}.` : 'no problems found.')
  const parseNote = parseErrors.length ? `\nNote: the template has ${parseErrors.length} syntax error${parseErrors.length === 1 ? '' : 's'} (first: line ${parseErrors[0].loc ? parseErrors[0].loc.start.line : '?'}, ${parseErrors[0].message}).` : ''
  const lines = problems.map(problem => `- line ${problem.line} ${problem.severity}: ${problem.message}`)
  const footer = problems.length ? '\nProps, events and slots of a component: get_component(\'<tag>\').' : ''
  return `${header}${parseNote}${lines.length ? `\n\n${lines.join('\n')}` : ''}${footer}`
}
