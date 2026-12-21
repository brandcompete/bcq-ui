# Tree Select (`bc-tree-select`)

Docs: https://bcq-ui.brandcompete.com/forms/tree-select/

`Tree Select` is a [form component](https://bcq-ui.brandcompete.com/forms/) for choosing from a hierarchy: a category, a location, a team member or a folder. The field stays one line tall and opens a [treeview](https://bcq-ui.brandcompete.com/ui/treeview/) with an optional search. It chooses one item, or checks several, where a fully checked folder shows as one label. Lazy folders load their children on opening. It works with the keyboard and screen readers, takes validation `rules` and works in an [async form](https://bcq-ui.brandcompete.com/forms/async-form/).

## `<bc-tree-select>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | String \| Number \| Array |  | undefined | The chosen item's `value` (or its index path such as `'0.2.1'` without one), `null` while empty; with `multiple` an array of the checked items' values in tree order |
| `v-model:visible` | Boolean |  | false | Whether the panel is open |
| `block` | Boolean |  | true | Full width; otherwise inline, `width` wide |
| `clearable` | Boolean |  | false | Shows the text field's clear icon; Delete and Backspace on the field clear it too |
| `close-on-select` | Boolean |  | true | Without `multiple`, choosing an item closes the panel and returns the focus to the field |
| `color` | String |  | 'primary' | Color of the chosen item and the checkboxes, one of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `disabled` | Boolean |  | false | Disables the component |
| `error` | Boolean |  | false | Shows the error state |
| `folders-selectable` | Boolean |  | false | Without `multiple`, folders can be chosen too (clicking a folder's name chooses it, its arrow opens it); otherwise only leaves can, and folders just open and close |
| `hint` | String |  | undefined | Text under the field; a failed rule's message replaces it |
| `icon` | String |  | 'chevron-down' | Icon at the end of the field |
| `icon-left` | String |  | undefined | Icon at the start of the field |
| `icon-provider` | String |  | 'mdi' | Icon provider of the icons |
| `icon-search` | String |  | 'magnify' | Icon of the search field |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `items` | Array |  | [] | The tree, as in the [treeview](https://bcq-ui.brandcompete.com/ui/treeview/): `{ label, value, icon, children, disabled, expanded, lazy }` objects or strings |
| `label` | String |  | undefined | Label above the field, naming it (and the tree) |
| `labels` | Object |  | {} | Built-in texts, merged over `{ loading: 'Loading…', more: '+{count} more', noResults: 'No matches', search: 'Search', tree: 'Options' }` (`tree` names the tree when there is no `label`) |
| `labels-uppercase` | Boolean |  | false | Uppercase label and hint |
| `load-children` | Function |  | undefined | Loads the children of `lazy: true` items on their first opening: `(item) => Promise<items>`, as in the [treeview](https://bcq-ui.brandcompete.com/ui/treeview/) |
| `max-labels` | Number |  | 3 | With `multiple`, how many labels the field shows before a `labels.more` count (`0`: all) |
| `multiple` | Boolean |  | false | Several items are checked (checkboxes) and the panel stays open; the value is an array |
| `name` | String |  | undefined | Name of the input |
| `open-all` | Boolean |  | false | Opens every folder on the first opening; otherwise only the items' `expanded` ones. The chosen items' folders are always opened |
| `panel-height` | String |  | '320px' | Maximum height of the tree in the panel (CSS), which scrolls beyond it |
| `path-separator` | String |  | ' › ' | Separator of the path with `show-path` |
| `placeholder` | String |  | undefined | Placeholder while empty |
| `placement` | String |  | 'bottom-start' | Panel placement, as in the [popover](https://bcq-ui.brandcompete.com/ui/popover/) |
| `popover-props` | Object |  | {} | More props for the [popover](https://bcq-ui.brandcompete.com/ui/popover/) panel; on screens narrower than 576px it is a centered dialog (`dialog-below`) |
| `readonly` | Boolean |  | false | Shows the value without opening |
| `roundness` | String |  | 'sm' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `rules` | Array |  | [] | Validation rules for the value (an array with `multiple`, e.g. `{ minItems: 2 }`), checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`), objects or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `searchable` | Boolean |  | false | A search field above the tree (accents and case ignored): it shows the matches with their folders. Typing on the closed field starts a search |
| `selection-mode` | String |  | 'leaf' | With `multiple`: `'leaf'` (the value holds leaves; checking a folder checks its leaves, and a fully checked folder shows as one label in the field) or `'independent'` (every item on its own) |
| `show-icons` | Boolean |  | true | Shows the items' icons in the tree |
| `show-path` | Boolean |  | false | The field shows the chosen items' paths (`Europe › Germany › Munich`), telling items with the same name apart |
| `size` | String |  | 'sm' | Component size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `text-field-props` | Object |  | {} | More props for the [text field](https://bcq-ui.brandcompete.com/forms/text-field/), e.g. `{ borderWidth: 2 }` |
| `treeview-props` | Object |  | {} | More props for the [treeview](https://bcq-ui.brandcompete.com/ui/treeview/), e.g. `{ indent: '12px', showIconFile: false }` |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on focus out (and on every change), `'input'` on every change, `'submit'` only by the form or `validate()` |
| `variant` | String |  | 'soft' | Variant of the chosen item's highlight, one of `solid`, `soft`, `outline` or `ghost` |
| `width` | String |  | '300px' | CSS width when not `block` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `change` | String \| Number \| Array \| null | Emitted when the value is final and differs from the last one: on choosing, clearing, and with `multiple` on closing the panel or focusing out |
| `update:value` | String \| Number \| Array | Emitted on updating the `v-model:value` |
| `update:visible` | Boolean | Emitted on updating the `v-model:visible` |

### Slots

| Slot | Description |
| --- | --- |
| `label` | An item's label in the tree, as the treeview's `label` slot (`{ item, value, level, open, active, checked, folder, disabled }`) |
| `prepend` | Before an item's label, replacing its icon (the same props) |
| `append` | After an item's label (the same props), e.g. a count |
| `footer` | Under the tree, with `{ clear, close }`, e.g. for Clear and Done buttons |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `open()` | undefined | Opens the panel |
| `close()` | undefined | Closes the panel |
| `toggle()` | undefined | Opens or closes the panel |
| `select(value)` | undefined | Chooses an item's value (with `multiple`: sets the checked values) |
| `clear()` | undefined | Empties the field |
| `focus()` | undefined | Focuses the field |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <!-- one choice: only the leaves (cities) can be chosen, the field shows the path -->
        <bc-tree-select v-model:value="city" label="Office" placeholder="Choose a city" :items="locations" searchable show-path @change="onChange" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <!-- several choices: a fully checked folder shows as one label -->
        <bc-tree-select v-model:value="permissions" label="Permissions" placeholder="No permissions" :items="permissionTree" multiple clearable open-all />
      </bc-grid-col>
      <bc-grid-col :span="12" :class="['p-1']">
        <!-- lazy folders: their children load on first opening -->
        <bc-tree-select v-model:value="folder" label="Save to" placeholder="Choose a folder" :items="folders" :load-children="loadFolders" folders-selectable show-path path-separator=" / " />
      </bc-grid-col>
    </bc-grid>
    <p :class="['mt-4']">City: {{ city }}, permissions: {{ permissions.join(', ') || 'none' }}, folder: {{ folder || 'none' }}</p>
    <p :class="['opacity-70']">{{ status }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      city: null,
      permissions: ['billing.invoices', 'billing.export'],
      folder: null,
      status: 'Choose something',
      locations: [{
        label: 'Europe',
        children: [
          { label: 'Germany', children: [{ label: 'Berlin', value: 'berlin' }, { label: 'Munich', value: 'munich' }] },
          { label: 'France', children: [{ label: 'Lyon', value: 'lyon' }, { label: 'Paris', value: 'paris' }] }
        ]
      }, {
        label: 'Asia',
        children: [
          { label: 'Japan', children: [{ label: 'Osaka', value: 'osaka' }, { label: 'Tokyo', value: 'tokyo' }] }
        ]
      }],
      permissionTree: [{
        label: 'Users',
        value: 'users',
        children: [{ label: 'View users', value: 'users.view' }, { label: 'Invite users', value: 'users.invite' }]
      }, {
        label: 'Billing',
        value: 'billing',
        children: [{ label: 'View invoices', value: 'billing.invoices' }, { label: 'Export invoices', value: 'billing.export' }]
      }],
      folders: [
        { label: 'Documents', value: 'documents', lazy: true },
        { label: 'Pictures', value: 'pictures', lazy: true }
      ]
    }
  },
  methods: {
    // a stand-in for a server request
    loadFolders (item) {
      return new Promise(resolve => {
        setTimeout(() => resolve(['Archive', 'Shared'].map(name => ({ label: name, value: `${item.value}/${name.toLowerCase()}` }))), 500)
      })
    },
    onChange (value) {
      this.status = `Office changed to ${value}`
    }
  }
}
</script>
```
