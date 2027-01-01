# Description List (`bc-description-list`)

Docs: https://bcq-ui.brandcompete.com/ui/description-list/

The `description-list` [component](https://bcq-ui.brandcompete.com/ui/) shows labels and their values, as on the detail page of a customer, an order or a product. Labels stand beside their values and move above them where space is short, and the pairs can fill several columns. Values can be links, have a copy button or be edited in place, and every item can have a slot of its own, e.g. for a chip. For many records with the same fields, use the [data table](https://bcq-ui.brandcompete.com/ui/data-table/).

## `<bc-description-list>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:items` | Array |  | [] | The pairs: `{ label, value, name, icon, href, target, copy, full, editable, type, multiline, rules }`. Arrays are joined with commas, booleans shown as Yes or No, missing values as a dash. `href` makes the value a link, `copy` adds a copy button (or copies another text, if it is one), `full` takes the whole row, `name` gives the item a slot of its own. `editable` turns the value into a [bc-inline-edit](https://bcq-ui.brandcompete.com/forms/inline-edit/), with its `type`, `multiline` and `rules` |
| `columns` | Number\|String |  | 1 | The most columns of pairs side by side; fewer where they don't fit |
| `copyable` | Boolean |  | false | A copy button for every value, except items with `copy: false` |
| `dense` | Boolean |  | false | Less space between the rows |
| `divider` | Boolean |  | true | Lines between the rows |
| `icon-provider` | String |  | 'mdi' | The [icon provider](https://bcq-ui.brandcompete.com/ui/icon/) of the items' icons |
| `label-weight` | String |  | 'normal' | Font weight of the labels |
| `label-width` | Number\|String |  | '10rem' | Width of the labels in the horizontal layout, in pixels or as a CSS length |
| `labels` | Object |  | {} | Texts, merged over the defaults: `copied`, `copy` (with `{label}`), `empty` (shown for missing values), `failed`, `no` and `yes` |
| `layout` | String |  | 'horizontal' | `horizontal`: the label beside its value, or above it where there is no room; `vertical`: always above it |
| `min-column-width` | Number\|String |  | '260px' | How narrow a column may get before there are fewer, with more than one |
| `save` | Function |  | undefined | `(item, value, previous) => Promise`, called when an edited value is saved, e.g. to send it to a server. The value changes once the Promise resolves; a rejected one keeps the field open and shows its message |
| `size` | String |  | 'sm' | Font size |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `edit` | Object | Emitted after a value was edited: `{ item, index, value, previous }` |
| `update:items` | Array | Emitted on updating the `v-model:items`, when a value was edited |

### Slots

| Slot | Description |
| --- | --- |
| `label` | The label of every item, gets `item` and `index` |
| `value` | The value of every item, gets `item`, `index`, `value` and `text` (as it would be shown) |
| `value-` | The value of the item with this `name`, e.g. `value-status`; gets the same as `value` |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-description-list v-model:items="order" :columns="2">
      <template v-slot:value-status="{ value }">
        <bc-chip :dismissible="false" color="success" variant="soft" size="xs">{{ value }}</bc-chip>
      </template>
    </bc-description-list>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      order: [
        { name: 'number', label: 'Order', value: 'A-1042', copy: true },
        { name: 'status', label: 'Status', value: 'Paid' },
        { name: 'email', label: 'Email', value: 'jane@example.com', href: 'mailto:jane@example.com' },
        { name: 'gift', label: 'Gift wrap', value: false },
        // click the text to change it
        { name: 'notes', label: 'Notes', value: 'Leave at the front desk', editable: true, full: true }
      ]
    }
  }
}
</script>
```
