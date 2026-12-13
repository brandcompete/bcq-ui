// the items as nodes, with the same keys as bc-treeview: an item's value, else its index path ('0.2.1')
// returns a flat list of { key, label, raw, parent, children (nodes or null), isFolder } in tree order
export function buildNodes (items, loaded = {}) {
  const list = []
  const roots = Array.isArray(items) ? items : (items ? [items] : [])
  const build = (entries, parent, path) => entries.map((raw, index) => {
    const item = raw && typeof raw === 'object' ? raw : { label: String(raw) }
    // the old format kept label and icon in item.item
    const legacy = item.item && typeof item.item === 'object' ? item.item : {}
    const keyPath = path ? `${path}.${index}` : String(index)
    const node = {
      key: item.value !== undefined ? item.value : keyPath,
      label: item.label !== undefined ? String(item.label) : (legacy.name !== undefined ? String(legacy.name) : ''),
      raw,
      parent,
      children: null,
      expanded: !!item.expanded
    }
    list.push(node)
    const ownChildren = Array.isArray(item.children) && item.children.length ? item.children : null
    const lazyChildren = item.lazy ? loaded[node.key] : undefined
    const children = ownChildren || (Array.isArray(lazyChildren) ? lazyChildren : null)
    if (children) {
      node.children = build(children, node, keyPath)
    }
    node.isFolder = !!node.children || (!!item.lazy && !ownChildren && lazyChildren === undefined)
    return node
  })
  build(roots, null, '')
  return list
}

// the node's labels from the root down
export function nodePath (node) {
  const labels = []
  let current = node
  while (current) {
    labels.unshift(current.label)
    current = current.parent
  }
  return labels
}

export function leafKeys (node) {
  if (!node.children) {
    return [node.key]
  }
  return node.children.reduce((keys, child) => keys.concat(leafKeys(child)), [])
}
