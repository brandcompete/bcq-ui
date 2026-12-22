# Table Layout (`bc-table-layout`, `bc-table-layout-row`, `bc-table-layout-cell`)

Docs: https://bcq-ui.brandcompete.com/content/table-layout/

Our `table-layout` component, along with its `row` and `cell` sub-components renders tables with a few handy props, making use of the [utility classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) and several table-only related CSS classes (`.table-layout-tr` and `.table-layout-thead`) and is suitable for simple layouts or simple grids. If you need a full-featured grid solution, have a look at the [data-table](https://bcq-ui.brandcompete.com/ui/data-table/), if you are building complex responsive layouts, you might want to check our [grid](https://bcq-ui.brandcompete.com/content/grid/) system, and for cards or galleries that fill the width on their own, our [auto-grid](https://bcq-ui.brandcompete.com/content/auto-grid/).

## `<bc-table-layout>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `border-collapse` | Boolean |  | true | Applies CSS `border-collapse: collapse \| separate` |
| `equal-cells` | Boolean |  | false | Applies CSS `table-layout: fixed \| auto` |
| `height` | String |  | undefined | Applies CSS `height` in any suitable unit |
| `width` | String |  | undefined | Component CSS `width` in any suitable unit |
| `x-align` | String |  | undefined | Horizontal alignment for the entire table, one of `'left'`, `'center'`, `'right'`, `'auto'` or `'justify'` |
| `y-align` | String |  | undefined | Vertical alignment for the entire table, one of `'top'`, `'middle'`, `'baseline'` or `'auto'` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## `<bc-table-layout-row>`

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## `<bc-table-layout-cell>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `full-width` | Boolean |  | false | Applies the `w-full` [utility CSS class](https://bcq-ui.brandcompete.com/content/utility-css-classes/) and expands the cell to `100%` |
| `width` | String |  | undefined | Component CSS `width` in any suitable unit |
| `x-align` | String |  | undefined | Horizontal alignment for a particular cell, one of `'left'`, `'center'`, `'right'`, `'auto'` or `'justify'` |
| `y-align` | String |  | undefined | Vertical alignment for a particular cell, one of `'top'`, `'middle'`, `'baseline'` or `'auto'` |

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
    <!-- a toolbar: label left, actions right, all vertically centered -->
    <bc-container :class="['mb-4', 'p-2', 'bg-primary-soft', 'border-round-md']">
      <bc-table-layout y-align="middle">
        <bc-table-layout-row>
          <bc-table-layout-cell full-width :class="['pl-2', 'font-semibold']">3 files selected</bc-table-layout-cell>
          <bc-table-layout-cell :class="['pl-2']">
            <bc-btn size="sm" variant="ghost" icon-left="download">Download</bc-btn>
          </bc-table-layout-cell>
          <bc-table-layout-cell :class="['pl-2']">
            <bc-btn size="sm" color="danger" icon-left="delete">Delete</bc-btn>
          </bc-table-layout-cell>
        </bc-table-layout-row>
      </bc-table-layout>
    </bc-container>
    <!-- equal-cells: every column gets the same width -->
    <bc-table-layout equal-cells x-align="center" :class="['mb-4']">
      <bc-table-layout-row>
        <bc-table-layout-cell v-for="stat in stats" :key="stat.label" :class="['p-2']">
          <bc-container :class="['text-2xl', 'font-bold']">{{ stat.value }}</bc-container>
          <bc-container :class="['text-sm']">{{ stat.label }}</bc-container>
        </bc-table-layout-cell>
      </bc-table-layout-row>
    </bc-table-layout>
    <!-- per-cell alignment and widths -->
    <bc-table-layout height="120px" :class="['border-1', 'border-solid', 'border-grey']">
      <bc-table-layout-row>
        <bc-table-layout-cell width="30%" y-align="top" :class="['p-2', 'bg-secondary-soft']">top</bc-table-layout-cell>
        <bc-table-layout-cell y-align="middle" x-align="center" :class="['p-2']">middle, center</bc-table-layout-cell>
        <bc-table-layout-cell width="30%" y-align="baseline" x-align="right" :class="['p-2', 'bg-secondary-soft']">baseline, right</bc-table-layout-cell>
      </bc-table-layout-row>
    </bc-table-layout>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      stats: [
        { label: 'Visitors', value: '12.4k' },
        { label: 'Sign-ups', value: '842' },
        { label: 'Conversion', value: '6.8%' }
      ]
    }
  }
}
</script>
```
