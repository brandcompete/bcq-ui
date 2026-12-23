# Chip Group (`bc-chip-group`)

Docs: https://bcq-ui.brandcompete.com/ui/chip-group/

A set of [chips](https://bcq-ui.brandcompete.com/ui/chip/) to pick from, for filters above search results, tags, topics or a compact single choice such as a size. Chips wrap freely over several lines and are selected one (`single`) or several at a time (`multiple`), with `mandatory` keeping a choice, `max` limiting it and `max-visible` hiding the rest behind a "+n more" chip. Dismissible chips leave through `v-model:items`. A single choice is a radiogroup with arrow keys, several are toggle buttons, and selected chips show a check icon besides their color.

## `<bc-chip-group>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | String |  | primary | Color of the chips (an item's own `color` wins) |
| `disabled` | Boolean |  | false | Disables every chip |
| `dismissible` | Boolean |  | false | Gives every chip a dismiss button (an item's own `dismissible` wins); with `v-model:items` the chip is removed, and Delete or Backspace on a chip does the same |
| `elevation` | String |  | none | Elevation of the chips |
| `font-size` | String |  | sm | Font size of the chips |
| `icon-provider` | String |  | mdi | Icon provider |
| `v-model:items` | Array |  | [] | The chips: strings, or `{ value, label, icon, color, disabled, dismissible }` objects (a missing `value` is the `label`). Dismissing a chip emits the array without it |
| `labels` | Object |  | {} | Built-in texts, for translations: `{ dismiss: 'Remove {label}', less: 'Show less', more: '+{count} more' }` |
| `mandatory` | Boolean |  | false | The selection can't be cleared: at least one chip stays selected |
| `max` | Number |  | undefined | At most that many selected chips (`multiple`); the others can't be picked until one is unselected |
| `max-visible` | Number |  | undefined | Shows only the first that many chips, then a `+n more` chip that shows the rest (and `Show less` after it) |
| `roundness` | String |  | full | Roundness of the chips |
| `v-model:selected` | Array |  | [] | Values of the selected chips |
| `selected-icon` | String |  | check | Icon of a selected chip in place of its own, so the selection doesn't rely on the color alone (empty: the item's icon stays) |
| `selected-variant` | String |  | solid | Color variant of the selected chips |
| `selection-mode` | String |  | multiple | `none` (a list of chips, e.g. tags), `single` (a radiogroup: one Tab stop, the arrow keys move and select) or `multiple` (toggle buttons) |
| `variant` | String |  | outline | Color variant of the chips that aren't selected |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:items` | Array | Emitted on updating the `v-model:items` (a chip was dismissed) |
| `update:selected` | Array | Emitted on updating the `v-model:selected` |
| `dismiss` | Object | A chip was dismissed: `{ item, index }` |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-chip-group
      v-model:selected="selected"
      v-model:items="topics"
      aria-label="Topics"
      color="info"
      :max-visible="5"
      dismissible />
    <p :class="['text-sm', 'mt-3']">Filtering by: {{ selected.join(', ') || 'nothing' }}</p>
    <bc-chip-group v-model:selected="size" :items="['S', 'M', 'L', 'XL']" aria-label="Size" selection-mode="single" color="discovery" mandatory />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      selected: ['vue'],
      size: ['M'],
      topics: [
        { value: 'vue', label: 'Vue', icon: 'vuejs' },
        { value: 'css', label: 'CSS', icon: 'language-css3' },
        { value: 'a11y', label: 'Accessibility', icon: 'human' },
        'Testing',
        'Performance',
        'Design',
        'Node.js'
      ]
    }
  }
}
</script>
```
