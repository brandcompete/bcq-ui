# Org Chart (`bc-org-chart`)

Docs: https://bcq-ui.brandcompete.com/ui/org-chart/

The `org-chart` [component](https://bcq-ui.brandcompete.com/ui/) draws a hierarchy, such as a company's reporting lines, as boxes joined by lines, top down or left to right. It takes a JSON feed as it comes: nested children, a flat list where each item names its parent's key, or both. Nodes show an avatar, name and title or your own content, collapse and load their children when first opened, and can be selected; the chart zooms, pans with the mouse and works with the keyboard. For long hierarchies in a list, use the [treeview](https://bcq-ui.brandcompete.com/ui/treeview/).

## `<bc-org-chart>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:collapsed` | Array |  | undefined | Keys of the collapsed nodes. Without it, items with `collapsed: true` start collapsed |
| `v-model:selected` | Array |  | [] | Keys of the selected nodes (with `selection-mode` `single` or `multiple`) |
| `v-model:zoom` | Number |  | 1 | Zoom factor, between `min-zoom` and `max-zoom` |
| `avatar-size` | String |  | 40px | Size of the built-in avatars |
| `avatars` | Boolean |  | true | Shows an avatar in the built-in node content: the item's `avatar` image, else its `icon`, else the initials of its `label` |
| `collapsible` | Boolean |  | true | Nodes with children get a toggle (showing the number of children while collapsed) |
| `color` | String |  | primary | Color of the selected nodes and the default color of the avatars |
| `disabled` | Boolean |  | false | Disables the chart |
| `elevation` | String |  | sm | Shadow of the nodes |
| `height` | String |  | undefined | Height of the chart, e.g. `480px`; a taller chart scrolls. Without it the chart is as high as its content and scrolls only sideways |
| `icon-collapse` | String |  | chevron-up | Toggle icon of an expanded node |
| `icon-expand` | String |  | chevron-down | Toggle icon of a collapsed node whose children aren't loaded yet |
| `icon-loading` | String |  | loading | Toggle icon while `load-children` runs |
| `icon-provider` | String |  | mdi | Icon provider |
| `inert` | Boolean |  | false | Makes the chart inert |
| `item-children` | String |  | children | Field holding an item's nested children |
| `item-key` | String |  | key | Field holding an item's unique key (the index path is used without one) |
| `item-parent` | String |  | parent | Field holding the key of an item's parent, for flat lists: top-level items whose parent key exists are placed under that item |
| `items` | Array\|Object |  | [] | The chart's data: nested items (`{ key, label, title, avatar, icon, color, members, class, disabled, selectable, collapsed, lazy, children }`; `members`, an array of `{ label, title, avatar, icon, color }`, puts several people side by side in one node, e.g. co-leads, with the `label` above them), a flat list of items with parent keys, or both. Several roots are drawn side by side |
| `labels` | Object |  | {} | Built-in texts, for translations: `{ collapse, empty, expand }` |
| `level-gap` | String |  | 40px | Space between the levels |
| `line-color` | String |  | undefined | Color of the connecting lines (any CSS color) |
| `line-style` | String |  | solid | Style of the connecting lines: `solid`, `dashed`, `dotted` |
| `line-width` | String |  | 1px | Width of the connecting lines |
| `load-children` | Function |  | undefined | Called with the item when a `lazy` node is opened for the first time; returns a Promise of its children |
| `max-zoom` | Number |  | 2 | Largest zoom factor |
| `min-zoom` | Number |  | 0.25 | Smallest zoom factor |
| `node-max-width` | String |  | 220px | Largest width of a node; longer texts wrap |
| `node-min-width` | String |  | 140px | Smallest width of a node |
| `orientation` | String |  | vertical | `vertical` (top down) or `horizontal` (left to right) |
| `pannable` | Boolean |  | true | Dragging the chart with the mouse scrolls it, once it is larger than its box |
| `roundness` | String |  | md | Roundness of the nodes |
| `selection-mode` | String |  | none | `none`, `single` or `multiple`; items with `selectable: false` can't be selected |
| `sibling-gap` | String |  | 16px | Space between neighbouring nodes |
| `size` | String |  | sm | Font size |
| `variant` | String |  | soft | Color variant of the selected nodes |
| `wheel-zoom` | Boolean |  | true | Ctrl/⌘ + mouse wheel and trackpad pinches zoom the chart |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:collapsed` | Array | Emitted on updating the `v-model:collapsed` |
| `update:selected` | Array | Emitted on updating the `v-model:selected` |
| `update:zoom` | Number | Emitted on updating the `v-model:zoom` |
| `node-click` | Object | A node was clicked (or Enter/Space pressed on it): `{ item, key, level, $event }` |
| `node-collapse` | Object | A node was collapsed: `{ item, key }` |
| `node-expand` | Object | A node was expanded or its lazy children loaded: `{ item, key }` |
| `node-select` | Object | A node was selected: `{ item, key }` |
| `node-unselect` | Object | A node was unselected: `{ item, key }` |

### Slots

| Slot | Description |
| --- | --- |
| `empty` | Shown when there are no items |
| `node` | Content of a node, replacing the avatar, label and title. Scope: `{ item, key, level, children, descendants, expanded, selected, disabled, loading, toggle }` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `collapseAll()` | undefined | Collapses every node, so only the roots are shown |
| `expandAll()` | undefined | Expands every node |
| `fit()` | undefined | Zooms out until the whole chart fits (its height too when the chart has a `height`), never above 1 |
| `resetZoom()` | undefined | Sets the zoom back to 1 |
| `reveal(key)` | undefined | Expands the node's ancestors and scrolls the node into the middle of the chart |
| `scrollToNode(key, center, smooth)` | undefined | Scrolls the chart so the node is in view (`center`: in the middle) |
| `zoomIn()` | undefined | Zooms in one step |
| `zoomOut()` | undefined | Zooms out one step |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- a flat feed: each item names its parent's key -->
    <bc-org-chart
      v-model:selected="selected"
      :items="people"
      selection-mode="single"
      aria-label="Company"
      @node-click="onNodeClick" />
    <p :class="['mt-2', 'opacity-70']">Selected: {{ selected.join(', ') || '-' }}</p>
    <!-- nested children, a custom node and horizontal lines -->
    <bc-org-chart :items="departments" orientation="horizontal" line-style="dashed" aria-label="Departments" :class="['mt-4']">
      <template v-slot:node="{ item, descendants }">
        <strong>{{ item.label }}</strong>
        <span :class="['text-xs', 'opacity-70']">{{ descendants }} teams</span>
      </template>
    </bc-org-chart>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      selected: [],
      people: [
        // several people in one box
        { key: 'ceo', label: 'Co-CEOs', color: 'primary', members: [{ label: 'Amelia Hart', title: 'Co-CEO' }, { label: 'Max Schneider', title: 'Co-CEO' }] },
        { key: 'cto', parent: 'ceo', label: 'Jonas Weber', title: 'CTO', color: 'info' },
        { key: 'cfo', parent: 'ceo', label: 'Priya Raman', title: 'CFO', color: 'success' },
        { key: 'eng', parent: 'cto', label: 'Lena Fischer', title: 'Engineering' },
        { key: 'design', parent: 'cto', label: 'Oscar Lind', title: 'Design' },
        { key: 'accounting', parent: 'cfo', label: 'David Novak', title: 'Accounting' }
      ],
      departments: {
        key: 'company',
        label: 'Company',
        children: [
          { key: 'product', label: 'Product', children: [{ key: 'web', label: 'Web' }, { key: 'mobile', label: 'Mobile' }] },
          { key: 'marketing', label: 'Marketing' }
        ]
      }
    }
  },
  methods: {
    onNodeClick ({ item }) {
      console.log('clicked', item.label)
    }
  }
}
</script>
```
