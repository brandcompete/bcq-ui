# Grid Layout (`bc-grid`, `bc-grid-col`)

Docs: https://bcq-ui.brandcompete.com/content/grid/

Our grid system is based on 12-column layout with 6 screen sizes, each one with another 12 columns. This creates visual consistency between layouts, while allowing flexibility across a wide variety of designs.

For many items of the same kind, such as cards or a gallery, our [auto-grid](https://bcq-ui.brandcompete.com/content/auto-grid/) fits as many columns as the width allows, without sizes on the items. To create tables or less complex layouts we recommend that you use our [table-layout](https://bcq-ui.brandcompete.com/content/table-layout/) component. If you are looking for ready-to-use full-featured grids, you should check our [data-table](https://bcq-ui.brandcompete.com/ui/data-table/).

## `<bc-grid>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `align` | String |  | undefined | Vertical alignment of the columns in a row: `start`, `center`, `end`, `stretch` or `baseline`. E.g. `end` lines up a checkbox with the fields of the dropdowns next to it |
| `cols` | Number \| String \| Object |  | undefined | The size of every `bc-grid-col` in the grid: `1` to `12`, `auto` (as wide as the content), or a size per screen size, e.g. `{ xs: 12, sm: 6, xl: 4 }`. A column's own `xs` to `xxl` win for that screen size; a column with its own `span` or `fixed` ignores it |
| `fill` | Boolean |  | false | The columns share the row equally and fill it, whatever their own sizes (`span`, `xxl` to `xs`), on every screen size |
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
| `align` | String |  | undefined | Vertical alignment of this column in its row, over the grid's `align`: `start`, `center`, `end`, `stretch`, `baseline` or `auto` |
| `fixed` | Boolean |  | false | Fixed width. Use with the `width` prop |
| `hide-on` | Array \| String |  | undefined | Hides the column on the given screen sizes, and only on those: `hide-on="xs"` or `:hide-on="['xs', 'sm']"` |
| `lg` | Number |  | undefined | Column span in `min-width: 992px`. Value must be between `1` and `12` |
| `md` | Number |  | undefined | Column span in `min-width: 768px`. Value must be between `1` and `12` |
| `offset` | Number \| Object |  | 0 | Column offset, `0` to `12`, or one per screen size, e.g. `{ md: 2, xl: 0 }` |
| `order` | Number \| String \| Object |  | undefined | Position in the row: `0` to `12`, `first` or `last`, or one per screen size, e.g. `{ xs: 'first' }`. Columns without it have `0`. Only the look changes: the keyboard and screen readers keep the order of the markup |
| `sm` | Number |  | undefined | Column span in `min-width: 576px`. Value must be between `1` and `12` |
| `span` | Number \| String |  | undefined | Column span, `1` to `12`, or `auto`: as wide as the content |
| `width` | String |  | undefined | Column width, use with `fixed: true` |
| `xl` | Number |  | undefined | Column span in `min-width: 1200px`. Value must be between `1` and `12` |
| `xs` | Number |  | undefined | Column span on phones only, `max-width: 575.98px`. Value must be between `1` and `12` |
| `xxl` | Number |  | undefined | Column span in `min-width: 1400px`. Value must be between `1` and `12` |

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
    <!-- the same sizes for every column: cols on the grid, a column's own props win -->
    <bc-grid :cols="{ xs: 12, sm: 6, lg: 3 }" :gutter="1" :class="['mb-4']">
      <bc-grid-col v-for="n in 3" :key="n">
        <bc-container :class="cellCssClasses">cols</bc-container>
      </bc-grid-col>
      <bc-grid-col :lg="2">
        <bc-container :class="cellCssClasses">cols, own lg 2</bc-container>
      </bc-grid-col>
    </bc-grid>
    <!-- first on phones, last from md up; an offset from lg up; a column hidden on phones -->
    <bc-grid :class="['mb-4']">
      <bc-grid-col :xs="12" :sm="4" :order="{ xs: 'first', md: 'last' }" :class="['p-1']">
        <bc-container :class="cellCssClasses">order</bc-container>
      </bc-grid-col>
      <bc-grid-col :xs="12" :sm="4" :lg="3" :offset="{ lg: 1 }" :class="['p-1']">
        <bc-container :class="cellCssClasses">offset from lg</bc-container>
      </bc-grid-col>
      <bc-grid-col :sm="4" hide-on="xs" :class="['p-1']">
        <bc-container :class="cellCssClasses">not on phones</bc-container>
      </bc-grid-col>
    </bc-grid>
    <!-- as wide as its content, next to a flexible column -->
    <bc-grid :class="['mb-4']">
      <bc-grid-col span="auto" :class="['p-1']">
        <bc-container :class="cellCssClasses">span auto</bc-container>
      </bc-grid-col>
      <bc-grid-col :class="['p-1']">
        <bc-container :class="cellCssClasses">fills the rest</bc-container>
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
