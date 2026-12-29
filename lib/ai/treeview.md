# Treeview (`bc-treeview`)

Docs: https://bcq-ui.brandcompete.com/ui/treeview/

The `treeview` [component](https://bcq-ui.brandcompete.com/ui/) shows nested data such as folders and files as a tree that opens and closes. Nodes have icons, an active (highlighted) node and optional checkboxes, where checking a folder checks everything inside it; open folders, checked nodes and the active node are all `v-model`s. A search filters the tree, folders can load their children when first opened, and the whole tree works with the keyboard. For large amounts of tabular data, use the [data-table](https://bcq-ui.brandcompete.com/ui/data-table/).

## `<bc-treeview>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:active` | String\|Number |  | undefined | The `value` of the active (highlighted) node, set by clicking a node or Enter |
| `v-model:opened` | Array |  | undefined | The `value`s of the open folders. Without it, the items' own `expanded: true` (or `open-all`) decides what starts open |
| `v-model:selected` | Array |  | [] | The `value`s of the checked nodes (with `checkboxes`), in tree order. In the `leaf` selection mode these are only the leaves; folders show whether all or some of their leaves are checked |
| `activatable` | Boolean |  | true | Clicking a node makes it the active one (`v-model:active`), highlighted in `color`/`variant` |
| `activatable-folders` | Boolean |  | true | Folders can become active too; when off, only leaves do and folders just open and close (as in the [tree select](https://bcq-ui.brandcompete.com/forms/tree-select/)) |
| `animated` | Boolean |  | true | Folders open and close with a short animation; never under reduced motion, while searching or with more than 200 rows at once |
| `checkboxes` | Boolean |  | false | Shows a checkbox per node, for `v-model:selected` |
| `checkboxes-icon-checked` | String |  | 'checkbox-marked-outline' | Icon of a checked node |
| `checkboxes-icon-indeterminate` | String |  | 'checkbox-intermediate' | Icon of a folder whose leaves are only partly checked |
| `checkboxes-icon-unchecked` | String |  | 'checkbox-blank-outline' | Icon of an unchecked node |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), for the active node |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `icon-expand` | String |  | 'chevron-right' | Icon of the open/close toggle, turned down while open |
| `icon-file` | String |  | 'file' | Icon of a leaf without its own `icon` |
| `icon-folder-closed` | String |  | 'folder' | Icon of a closed folder without its own `icon` |
| `icon-folder-open` | String |  | 'folder-open' | Icon of an open folder without its own `icon` |
| `icon-loading` | String |  | 'loading' | Icon of the row shown while a lazy folder loads |
| `icon-provider` | String |  | 'mdi' | The [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider` |
| `indent` | String |  | '20px' | Indentation per level |
| `inert` | Boolean |  | false | Sets the HTML `inert` attribute: the tree can't be clicked or focused, without the disabled look |
| `items` | Array\|Object |  | [] | The nodes: `{ value, label, icon, children, disabled, lazy, expanded }`, plus any data of your own (passed to the slots). Give every node a unique `value`, which the models use; without one it is its position (`'0.2.1'`). A disabled folder disables its contents. A single root object (and the old `{ item: { name, icon } }` format) also works |
| `labels` | Object |  | {} | Texts, merged over the defaults: `{ loading: 'Loading…', noResults: 'No matches' }` |
| `load-children` | Function |  | undefined | Loads the children of a `lazy: true` node when it is first opened: `item => Promise<children>`. A loading row shows meanwhile; a rejected Promise closes the node again, so opening it retries |
| `open-all` | Boolean |  | false | Starts with every folder open (without `v-model:opened`) |
| `open-on-click` | Boolean |  | true | Clicking a folder's row opens or closes it; otherwise only its toggle does |
| `roundness` | String |  | 'md' | One of the `border-radius` CSS classes, for the rows, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `search` | String |  | '' | Filters the tree (case and accents ignored): the matching nodes with their folders open, and everything inside matching folders; the match is highlighted |
| `selection-mode` | String |  | 'leaf' | `'leaf'`: checking a folder checks its leaves, and the model holds the leaves; disabled leaves keep their state. `'independent'`: every node is checked on its own |
| `show-icon-file` | Boolean |  | true | Shows `icon-file` on leaves without their own `icon` |
| `show-icons` | Boolean |  | true | Shows the folder and file icons |
| `size` | String |  | 'sm' | Font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `variant` | String |  | 'soft' | One of the [UI color variants](https://bcq-ui.brandcompete.com/content/colors/), for the active node |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:active` | String\|Number | Emitted on updating the `v-model:active` |
| `update:opened` | Array | Emitted on updating the `v-model:opened` |
| `update:selected` | Array | Emitted on updating the `v-model:selected` |
| `item-click` | Object | Emitted when an enabled node is clicked (or Enter is pressed on it): `{ item, key, level, $event }` |

### Slots

| Slot | Description |
| --- | --- |
| `prepend` | Replaces a node's icon. Slot props: `{ item, value, level, open, active, checked, folder, disabled }` |
| `label` | Replaces a node's label (and the search highlight). Same slot props |
| `append` | Content after a node's label, e.g. a size or actions. Same slot props |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `expandAll()` | undefined | Opens every folder (not the lazy ones that haven't loaded) |
| `collapseAll()` | undefined | Closes every folder |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-text-field v-model:value="search" placeholder="Search" :clearable="true" :class="['mb-2']" />
        <bc-treeview v-model:active="active" :items="files" :search="search" :open-all="true" aria-label="Files">
          <template v-slot:append="{ item }">
            <span v-if="item.size" :class="['text-xs', 'opacity-50', 'pl-2']">{{ item.size }}</span>
          </template>
        </bc-treeview>
        <p :class="['mt-2', 'opacity-70']">Active: {{ active || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <!-- checking a folder checks everything inside it; the model holds the leaves -->
        <bc-treeview v-model:selected="backup" :items="folders" :checkboxes="true" :activatable="false" :show-icons="false" :open-all="true" aria-label="Back up" />
        <p :class="['mt-2', 'opacity-70']">Back up: {{ backup.join(', ') || 'nothing' }}</p>
        <!-- folders that load their children when opened -->
        <bc-treeview :items="servers" :load-children="loadChildren" :class="['mt-4']" aria-label="Servers" />
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      search: '',
      active: 'brief',
      backup: ['documents/cv', 'photos/alps'],
      files: [
        {
          value: 'relaunch',
          label: 'Website relaunch',
          children: [
            { value: 'brief', label: 'brief.pdf', icon: 'file-pdf-box', size: '1.2 MB' },
            { value: 'budget', label: 'budget.xlsx', icon: 'file-excel-box', size: '48 KB' },
            { value: 'moodboard', label: 'moodboard.png', icon: 'file-image', size: '6.1 MB' }
          ]
        },
        {
          value: 'archive',
          label: 'Archive',
          children: [
            { value: 'contracts', label: 'contracts-2025.zip', icon: 'folder-zip', size: '22 MB' }
          ]
        },
        { value: 'confidential', label: 'Confidential', disabled: true, children: [{ value: 'salaries', label: 'salaries.xlsx' }] },
        { value: 'notes', label: 'notes.md', icon: 'language-markdown', size: '2 KB' }
      ],
      folders: [
        {
          value: 'documents',
          label: 'Documents',
          children: [
            { value: 'documents/cv', label: 'cv.pdf' },
            { value: 'documents/taxes', label: 'taxes.pdf' }
          ]
        },
        {
          value: 'photos',
          label: 'Photos',
          children: [
            { value: 'photos/alps', label: 'alps.jpg' },
            { value: 'photos/lake', label: 'lake.jpg' }
          ]
        },
        { value: 'music', label: 'Music' }
      ],
      servers: [
        { value: 'eu', label: 'eu-central', icon: 'server-network', lazy: true },
        { value: 'us', label: 'us-east', icon: 'server-network', lazy: true }
      ]
    }
  },
  methods: {
    // a fake request: three machines per region, after half a second
    loadChildren (item) {
      return new Promise(resolve => {
        setTimeout(() => {
          resolve([1, 2, 3].map(index => ({ value: `${item.value}-${index}`, label: `${item.label}-${index}`, icon: 'server' })))
        }, 500)
      })
    }
  }
}
</script>
```
