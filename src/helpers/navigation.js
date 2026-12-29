// the sidebar's branches: the sections about the library itself, and between them the content, ui and forms pages by
// purpose (the first of a page's meta.tags, see page-tags.js), which says more than the section they are in
const SECTIONS_BEFORE = [
  'getting-started'
]
const SECTIONS_AFTER = [
  'directives',
  'api',
  'about'
]

// tags shown in another tag's branch: few pages, looked for among the others
const MERGED_TAGS = {
  pickers: 'inputs'
}

const TAG_ICONS = {
  layout: 'page-layout-body',
  navigation: 'compass-outline',
  actions: 'gesture-tap-button',
  inputs: 'form-textbox',
  feedback: 'bell-outline',
  overlays: 'layers-outline',
  data: 'chart-bar',
  media: 'image-multiple-outline',
  text: 'format-text',
  styling: 'palette-outline',
  effects: 'auto-fix'
}

// the branch of a tag, whether or not it has pages
function tagBranch (tag) {
  return `tag:${MERGED_TAGS[tag] || tag}`
}

// the branches with their routes: [{ value, label, icon, routes }]. A page is listed once, in the section of its path
// (some api and content routes exist a second time, in getting started's category page)
export function makeNavigation (routes, lang, icons) {
  const branches = new Map()
  const addBranch = (value, label, icon) => branches.set(value, { value, label, icon, routes: [] })
  SECTIONS_BEFORE.forEach(section => addBranch(`section:${section}`, lang[section], icons[section]))
  Object.keys(lang.tags).filter(tag => !MERGED_TAGS[tag]).forEach(tag => addBranch(tagBranch(tag), lang.tags[tag], TAG_ICONS[tag]))
  SECTIONS_AFTER.forEach(section => addBranch(`section:${section}`, lang[section], icons[section]))

  const listed = new Set()
  routes.filter(route => route.render && route.meta).forEach(route => {
    const section = route.path.split('/')[1]
    const tag = (route.meta.tags || [])[0]
    const branch = branches.get(`section:${section}`) || branches.get(tagBranch(tag))
    if (branch && !listed.has(route.path)) {
      listed.add(route.path)
      branch.routes.push(route)
    }
  })
  // by purpose: pages of several sections, so by title; the sections keep the router's order
  branches.forEach(branch => {
    if (branch.value.startsWith('tag:')) {
      branch.routes.sort((a, b) => a.meta.pageTitle.localeCompare(b.meta.pageTitle))
    }
  })
  return [...branches.values()].filter(branch => branch.routes.length)
}
