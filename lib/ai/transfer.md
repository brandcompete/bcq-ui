# Transfer (`bc-transfer`)

Docs: https://bcq-ui.brandcompete.com/forms/transfer/

The `transfer` [component](https://bcq-ui.brandcompete.com/forms/) (also known as a dual listbox or pick list) shows two lists side by side and moves items from one to the other: check some and use the buttons, double click one, or do it all with the keyboard. The chosen values are one array in `v-model:value`, in the order of the target list, which can be made reorderable. Lists can be searched and limited, and stack in narrow places. For a handful of options, use a [checkbox group](https://bcq-ui.brandcompete.com/forms/checkbox-group/).

## `<bc-transfer>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | Array |  | [] | The values of the items in the target list, in its order. Added items go to its end; values no item has are kept |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/): the buttons, the checked items and the focus |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `error` | Boolean |  | false | Marks the field invalid |
| `filterable` | Boolean |  | false | Adds a search field to each list, matching labels and descriptions without case and accents. Select all then means the items shown; checked items stay checked while hidden and are moved too |
| `height` | String |  | '16rem' | CSS height of each list |
| `hint` | String |  | undefined | A text below the lists, replaced by a failed rule's message |
| `icon-add` | String |  | 'chevron-right' | Icon of the button adding the checked items; turned to point down when the lists are stacked |
| `icon-checked` | String |  | 'checkbox-marked-outline' | Icon of a checked item |
| `icon-down` | String |  | 'arrow-down' | Icon of the move down button |
| `icon-provider` | String |  | 'mdi' | The [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider` |
| `icon-remove` | String |  | 'chevron-left' | Icon of the button removing the checked items; turned to point up when the lists are stacked |
| `icon-search` | String |  | 'magnify' | Icon of the search fields |
| `icon-unchecked` | String |  | 'checkbox-blank-outline' | Icon of an unchecked item |
| `icon-up` | String |  | 'arrow-up' | Icon of the move up button |
| `inert` | Boolean |  | false | Sets the HTML `inert` attribute: the lists can't be clicked or focused, without the disabled look |
| `items` | Array |  | [] | All items of both lists: strings/numbers, or `{ value, label, description, disabled }` objects (more keys reach the `item` slot). A disabled item can't be checked or moved |
| `label` | String |  | undefined | The field's label; without one, name it with `aria-label` |
| `labels` | Object |  | {} | Texts, merged over the defaults: `{ source: 'Available', target: 'Selected', add: 'Add the checked items', remove: 'Remove the checked items', max: 'At most {max} items can be selected', selectAll: 'Select all', search: 'Search', empty: 'No items', noResults: 'No matches', moveUp: 'Move up', moveDown: 'Move down', moved: '{count} moved to {list}' }`; `source` and `target` are the lists' titles |
| `max` | Number |  | undefined | Maximum number of items in the target list: checking more than fit disables the add button |
| `name` | String |  | undefined | The field's name in the `invalid` event of an [async form](https://bcq-ui.brandcompete.com/forms/async-form/) |
| `reorderable` | Boolean |  | false | Adds buttons (and `Alt` + arrow keys) that move the checked items of the target list up and down; not while it is searched |
| `roundness` | String |  | 'md' | Border radius of the lists. One of the border-round CSS classes |
| `rules` | Array |  | [] | Validation rules for the array of target values, checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`, `'email'`), objects (`{ minLength: 3, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `select-all` | Boolean |  | true | A select all checkbox on top of each list, indeterminate while only some items are checked |
| `size` | String |  | 'sm' | Font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on every change and on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change, so the message goes once the value is fixed |
| `vertical` | Boolean |  | false | Always stacks the lists; they also stack by themselves when the component is at most 480px wide |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `move` | Object | Emitted when items change lists: `{ values, to }`, `to` being `'source'` or `'target'` |
| `update:value` | Array | Emitted on updating the `v-model:value` |

### Slots

| Slot | Description |
| --- | --- |
| `item` | The content of an item, next to its checkbox. Slot props: `item` (your object, or `{ value, label }`), `side` (`'source'` or `'target'`) and `checked` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `focus()` | undefined | Focuses the source list, or the target list when the source is empty |
| `move(values, to)` | undefined | Moves the items with these values to `'source'` or `'target'`, within `max` |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- searchable lists; the target's order can be changed with the buttons or alt + arrow keys -->
    <bc-transfer
      v-model:value="columns"
      label="Columns of the report"
      :labels="{ source: 'Available columns', target: 'Shown columns' }"
      :items="columnItems"
      filterable
      reorderable />
    <p :class="['my-3', 'text-sm', 'opacity-70']">Shown: {{ columns.join(', ') || 'none' }}</p>
    <bc-divider :class="['my-4']" />
    <!-- at most two, with the items' content from the slot -->
    <bc-transfer v-model:value="team" label="Pick up to two reviewers" :items="people" :max="2" :select-all="false" height="10rem" color="discovery" @move="onMove">
      <template v-slot:item="{ item }"><strong>{{ item.label }}</strong>, {{ item.role }}</template>
    </bc-transfer>
    <p :class="['mt-3', 'text-sm', 'opacity-70']">{{ lastMove }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      columns: ['name', 'email'],
      columnItems: [
        { value: 'name', label: 'Name' },
        { value: 'email', label: 'Email', description: 'Work address' },
        { value: 'phone', label: 'Phone' },
        { value: 'department', label: 'Department' },
        { value: 'location', label: 'Location' },
        { value: 'salary', label: 'Salary (no access)', disabled: true }
      ],
      team: [],
      people: [
        { value: 1, label: 'Ada', role: 'design' },
        { value: 2, label: 'Ben', role: 'development' },
        { value: 3, label: 'Chloé', role: 'product' }
      ],
      lastMove: 'Nobody moved yet'
    }
  },
  methods: {
    onMove ({ values, to }) {
      this.lastMove = `Moved ${values.length} to the ${to} list`
    }
  }
}
</script>
```
