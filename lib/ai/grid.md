# Grid Layout (`bc-grid`, `bc-grid-col`)

Docs: https://bcq-ui.brandcompete.com/content/grid/

Our grid system is based on 12-column layout by 4 breakpoints, each one with another 12 columns. This creates visual consistency between layouts, while allowing flexibility across a wide variety of designs.

For many items of the same kind, such as cards or a gallery, our [auto-grid](https://bcq-ui.brandcompete.com/content/auto-grid/) fits as many columns as the width allows, without sizes on the items. To create tables or less complex layouts we recommend that you use our [table-layout](https://bcq-ui.brandcompete.com/content/table-layout/) component. If you are looking for ready-to-use full-featured grids, you should check our [data-table](https://bcq-ui.brandcompete.com/ui/data-table/).

## `<bc-grid>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `align` | String |  | undefined | Vertical alignment of the columns in a row: `start`, `center`, `end`, `stretch` or `baseline`. E.g. `end` lines up a checkbox with the fields of the dropdowns next to it |
| `fill` | Boolean |  | false | The columns share the row equally and fill it, whatever their own sizes (`span`, `xl` to `xs`), on every screen size |
| `gutter` | Number \| String |  | undefined | Space between the columns, `0` to `3` (`0`, `0.25rem`, `0.5rem`, `1rem`): the columns are padded and the grid stays flush with its container. Wins over `no-gutter`; a padding class on a column wins over it. Grids stacked as rows need `mt-1` to `mt-3` (the gutter's value) on every grid after the first, or their columns touch |
| `justify` | String |  | undefined | Horizontal distribution of columns narrower than the row: `start`, `center`, `end`, `between`, `around` or `evenly` |
| `no-gutter` | Boolean |  | true | No space between the columns. `false` without `gutter` is `gutter="2"` |
| `wrap` | Boolean |  | true | Wrap columns |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## `<bc-grid-col>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `fixed` | Boolean |  | false | Fixed width. Use with the `width` prop |
| `lg` | Number |  | undefined | Column span in `min-width: 992px`. Value must be between `1` and `12` |
| `md` | Number |  | undefined | Column span in `min-width: 768px`. Value must be between `1` and `12` |
| `offset` | Number |  | 0 | Column offset. Value must be between `0` and `12` |
| `sm` | Number |  | undefined | Column span in `min-width: 576px`. Value must be between `1` and `12` |
| `span` | Number \| String |  | undefined | Column span, value must be between `1` and `12` |
| `width` | String |  | undefined | Column width, use with `fixed: true` |
| `xl` | Number |  | undefined | Column span in `min-width: 1200px`. Value must be between `1` and `12` |
| `xs` | Number |  | undefined |  |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- equal columns: bc-grid-col without span shares the row -->
    <bc-grid :class="['mb-4']">
      <bc-grid-col v-for="plan in plans" :key="plan" :class="['p-1']">
        <bc-container :class="cellCssClasses">{{ plan }}</bc-container>
      </bc-grid-col>
    </bc-grid>
    <!-- spans out of 12 and an offset -->
    <bc-grid :class="['mb-4']">
      <bc-grid-col :span="8" :class="['p-1']">
        <bc-container :class="cellCssClasses">span 8</bc-container>
      </bc-grid-col>
      <bc-grid-col :span="4" :class="['p-1']">
        <bc-container :class="cellCssClasses">span 4</bc-container>
      </bc-grid-col>
      <bc-grid-col :span="6" :offset="3" :class="['p-1']">
        <bc-container :class="cellCssClasses">span 6, offset 3</bc-container>
      </bc-grid-col>
    </bc-grid>
    <!-- responsive: 1 column on phones, 2 on tablets, 4 on desktops -->
    <bc-grid :class="['mb-4']">
      <bc-grid-col v-for="n in 4" :key="n" :xs="12" :md="6" :lg="3" :class="['p-1']">
        <bc-container :class="cellCssClasses">xs 12 / md 6 / lg 3</bc-container>
      </bc-grid-col>
    </bc-grid>
    <!-- a fixed-width column next to a flexible one -->
    <bc-grid>
      <bc-grid-col fixed width="180px" :class="['p-1']">
        <bc-container :class="cellCssClasses">fixed 180px</bc-container>
      </bc-grid-col>
      <bc-grid-col :class="['p-1']">
        <bc-container :class="cellCssClasses">fills the rest</bc-container>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      plans: ['Free', 'Starter', 'Team', 'Enterprise'],
      cellCssClasses: ['p-2', 'text-sm', 'text-center', 'truncate', 'bg-primary-soft', 'border-round-sm']
    }
  }
}
</script>
```
