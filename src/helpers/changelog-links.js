// links the component and directive names in rendered release notes to their docs pages: bc-range-slider ->
// /forms/range-slider, bc-card-title -> /ui/card (the longest name with a page), v-ripple -> /directives/ripple.
// shared by the release notes page (src/components/section-md) and the snapshots (bcq-cli/ssr.cjs)

const NAME_PATTERN = /(?<![\w-])(bc|v)-[a-z0-9]+(?:-[a-z0-9]+)*(?![\w-])/g

// tags whose text is never linked: code, links, preformatted text
const SKIPPED_TAGS = ['a', 'code', 'pre']

// components documented on a page of another name (the api pages), linked there while that page exists
const OTHER_PAGES = {
  'confirm-dialog': '/api/messages-and-dialogs',
  confetti: '/ui/particles'
}

// { 'range-slider': '/forms/range-slider', ... } for components, { ripple: '/directives/ripple', ... } for directives
const makePageMaps = (paths) => {
  const components = {}
  const directives = {}
  paths.forEach(path => {
    const [, category, name] = String(path).split('/')
    if (!name) {
      return
    }
    if (category === 'directives') {
      directives[name] = path
    } else if (['content', 'ui', 'forms'].includes(category) && !components[name]) {
      components[name] = path
    }
  })
  Object.keys(OTHER_PAGES).forEach(name => {
    if (!components[name] && paths.map(String).includes(OTHER_PAGES[name])) {
      components[name] = OTHER_PAGES[name]
    }
  })
  return { components, directives }
}

// the page of a name: a directive by its own name only (v-model has none), a component by its name or the longest
// leading part of it with a page (sub-components such as bc-card-title, bc-stepper-step)
const findPage = (name, maps) => {
  const [prefix, ...parts] = name.split('-')
  if (prefix === 'v') {
    return maps.directives[parts.join('-')] || null
  }
  for (let count = parts.length; count > 0; count--) {
    const page = maps.components[parts.slice(0, count).join('-')]
    if (page) {
      return page
    }
  }
  return null
}

// html: the rendered markdown; paths: the site's page paths (router or sitemap). each name is linked once per list
// item (or paragraph/heading), not inside code or existing links
export const linkComponentNames = (html, paths) => {
  const maps = makePageMaps(paths)
  let skipDepth = 0
  let linked = new Set()
  return String(html).split(/(<[^>]+>)/).map(part => {
    const tag = part.match(/^<(\/?)([a-z0-9]+)/i)
    if (tag) {
      const name = tag[2].toLowerCase()
      if (SKIPPED_TAGS.includes(name)) {
        skipDepth = Math.max(skipDepth + (tag[1] ? -1 : 1), 0)
      } else if (!tag[1] && ['li', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(name)) {
        linked = new Set()
      }
      return part
    }
    if (skipDepth) {
      return part
    }
    return part.replace(NAME_PATTERN, name => {
      const page = findPage(name, maps)
      if (!page || linked.has(name)) {
        return name
      }
      linked.add(name)
      return `<a href="${page}" v-link>${name}</a>`
    })
  }).join('')
}

// the page of one component (its name without bc-, e.g. data-table or card-title), null without one; used by the
// home page's component links
export const findComponentPage = (name, paths) => findPage(`bc-${name}`, makePageMaps(paths))
