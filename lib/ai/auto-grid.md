# Auto Grid (`bc-auto-grid`)

Docs: https://bcq-ui.brandcompete.com/content/auto-grid/

Our `auto-grid` fits as many equal columns as the width allows, using CSS grid: you set how narrow an item may get with `min-item-width`, and the columns follow the space available, without breakpoints or sizes on the items. Ideal for cards, tiles, galleries and dashboards. To place each column yourself on a 12-column layout, use our [grid](https://bcq-ui.brandcompete.com/content/grid/); for content that lines up in rows and cells, our [table-layout](https://bcq-ui.brandcompete.com/content/table-layout/). The table below compares the three.

## `<bc-auto-grid>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `align` | String |  | undefined | Vertical alignment of the items in a row: `start`, `center`, `end` or `stretch` (the grid's default: the items of a row are equally tall) |
| `fit` | Boolean |  | false | With fewer items than would fit in a row, the items stretch to fill it (`auto-fit`). Without it, the empty columns stay and the items keep their width (`auto-fill`) |
| `gap` | Number \| String |  | 2 | Space between the items, `0` to `4`, the scale of the `gap-*` utility classes (`0`, `0.25rem`, `0.5rem`, `1rem`, `1.5rem`) |
| `max-columns` | Number \| String |  | undefined | At most this many columns, however wide the grid is. The items still wrap to fewer columns when `min-item-width` doesn't fit |
| `min-item-width` | Number \| String |  | 240px | The narrowest an item may get before the grid drops a column: a CSS length, or a number of pixels. In a container narrower than this, an item takes the full width |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The items: every child element is one item |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- as many columns as fit, none narrower than 160px: resize the preview to see them change -->
    <bc-auto-grid min-item-width="160px" :class="['mb-4']">
      <bc-container v-for="photo in photos" :key="photo" :class="cellCssClasses">{{ photo }}</bc-container>
    </bc-auto-grid>
    <!-- at most 3 columns with a wider gap; fit stretches two items over the whole row -->
    <bc-auto-grid min-item-width="200px" :max-columns="3" :gap="3" fit>
      <bc-container v-for="plan in plans" :key="plan" :class="cellCssClasses">{{ plan }}</bc-container>
    </bc-auto-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      photos: ['Mountains', 'Sea', 'Forest', 'Desert', 'City', 'Lake', 'Canyon', 'Glacier'],
      plans: ['Monthly', 'Yearly'],
      cellCssClasses: ['p-4', 'text-sm', 'text-center', 'truncate', 'bg-primary-soft', 'border-round-sm']
    }
  }
}
</script>
```
