// items: an array of nodes (or one root node)
[
  {
    value: 'docs',                // unique, used by v-model:opened/selected/active
    label: 'Documents',
    icon: 'folder-account',       // optional, replaces the folder/file icon
    expanded: true,               // starts open (without v-model:opened)
    disabled: false,              // also disables everything inside
    children: [
      { value: 'docs/cv', label: 'cv.pdf', icon: 'file-pdf-box', size: '120 KB' } // own data goes to the slots
    ]
  },
  {
    value: 'server',
    label: 'Server',
    lazy: true                    // children come from load-children when it is first opened
  }
]

// load-children: item => Promise of the item's children
loadChildren (item) {
  return fetch(`/api/folders/${item.value}`).then(response => response.json())
}
