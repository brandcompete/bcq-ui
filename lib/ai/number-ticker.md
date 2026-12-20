# Number Ticker (`bc-number-ticker`)

Docs: https://bcq-ui.brandcompete.com/ui/number-ticker/

The `number-ticker` [component](https://bcq-ui.brandcompete.com/ui/) animates a number to its value when it scrolls into view: counting up or down, or rolling each digit like an odometer. It is formatted with `Intl.NumberFormat`, so currencies, percentages, compact numbers and other languages work, and a new value animates from the one shown. Screen readers only get the final value, and reduced motion shows it at once. It pairs well with the [KPI](https://bcq-ui.brandcompete.com/ui/kpi/) component.

## `<bc-number-ticker>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | Number | yes | undefined | The number to count or roll to; a new value animates from the number shown |
| `delay` | Number |  | 0 | Milliseconds to wait before it starts, e.g. to stagger a row of stats |
| `duration` | Number |  | 1500 | Milliseconds of the animation |
| `easing` | String\|Function |  | 'ease-out' | `count`: `linear`, `ease-out`, `ease-in-out`, or a function `t => eased t` (both from 0 to 1) |
| `format-options` | Object |  | {} | `Intl.NumberFormat` options, e.g. `{ style: 'currency', currency: 'EUR' }`, `{ style: 'percent' }` or `{ notation: 'compact' }`; without fraction digits, every step has the value's own decimals |
| `from` | Number |  | 0 | Where the first animation starts |
| `locale` | String |  | undefined | The number's language (separators, digits); the browser's by default |
| `mode` | String |  | 'count' | `count`: the number counts up or down; `roll`: each digit rolls in its own column, like an odometer |
| `prefix` | String |  | '' | Text before the number |
| `start-on-view` | Boolean |  | true | Starts when half of it scrolls into view (once); `false`: right away |
| `suffix` | String |  | '' | Text after the number |
| `tabular-nums` | Boolean |  | true | Digits of one width (`font-variant-numeric: tabular-nums`), so the number doesn't wobble while it changes |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `finish` | Number | Emitted with the value when an animation has ended (at once under reduced motion) |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `start()` | undefined | Runs the animation again, from `from` to the value |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <p :class="['text-4xl', 'font-bold', 'mb-2']">
      <bc-number-ticker :value="users" />
    </p>
    <p :class="['text-2xl', 'mb-4']">
      <bc-number-ticker :value="revenue" mode="roll" :format-options="{ style: 'currency', currency: 'EUR' }" />
    </p>
    <!-- a new value animates from the number shown -->
    <bc-btn variant="soft" @click="users += Math.round(Math.random() * 500); revenue = Math.round(Math.random() * 100000) / 100">New values</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      users: 12480,
      revenue: 482.75
    }
  }
}
</script>
```
