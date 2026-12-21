# Number Field (`bc-number-field`)

Docs: https://bcq-ui.brandcompete.com/forms/number-field/

`Number Field` is a [form component](https://bcq-ui.brandcompete.com/forms/) for numbers: quantities, prices, percentages and measurements. It formats the value for the locale with `Intl.NumberFormat` (currency, percent, units through a prefix or suffix) and reads typed text in the same format. Up and down buttons, the arrow keys and PageUp/PageDown step within `min` and `max`. Screen readers announce it as a spin button. Like the other fields, it takes validation `rules` and works in an [async form](https://bcq-ui.brandcompete.com/forms/async-form/).

## `<bc-number-field>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | Number |  | undefined | The number, or `null` while empty. Typed text is emitted as soon as it reads as a number (not yet clamped); Enter or focus out clamps it into `min`/`max` and formats the text, text that isn't a number goes back to the last value |
| `block` | Boolean |  | true | Full width; otherwise inline, `width` wide |
| `clearable` | Boolean |  | false | Shows the text field's clear icon |
| `controls` | String |  | 'stacked' | The up and down buttons: `'stacked'` (up above down, after the text), `'end'` (side by side after the text), `'split'` (down before, up after) or `'none'`. Holding a button repeats; the buttons aren't Tab stops (the keys do the same) |
| `disabled` | Boolean |  | false | Disables the component |
| `error` | Boolean |  | false | Shows the error state |
| `format-options` | Object |  | {} | [Intl.NumberFormat options](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat#options), e.g. `{ style: 'currency', currency: 'EUR' }`, `{ style: 'percent' }` (the value is a fraction, 0.15 for 15 %), `{ maximumFractionDigits: 0 }`, `{ useGrouping: false }`. Values are rounded to the decimals the format shows |
| `hint` | String |  | undefined | Text under the field; a failed rule's message replaces it |
| `icon` | String |  | undefined | Icon at the start of the field |
| `icon-decrement` | String |  | 'menu-down' | Icon of the decrement (down) button |
| `icon-increment` | String |  | 'menu-up' | Icon of the increment (up) button |
| `icon-provider` | String |  | 'mdi' | Icon provider of the icons |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `label` | String |  | undefined | Label above the field, naming it |
| `labels` | Object |  | {} | The buttons' names for screen readers, merged over `{ decrement: 'Decrease', increment: 'Increase' }` |
| `labels-uppercase` | Boolean |  | false | Uppercase label and hint |
| `large-step` | Number |  | undefined | The step of PageUp/PageDown; default ten steps |
| `locale` | String |  | undefined | BCP 47 locale of the format and of typed text (decimal and group separators), e.g. `'de-DE'`; the browser's by default |
| `max` | Number |  | undefined | The largest value: the buttons and keys stop there, typed values are clamped to it on Enter or focus out |
| `min` | Number |  | undefined | The smallest value, as `max`; also the start of the step grid (stepping from 3 with `min` 1 and `step` 2 goes to 5) |
| `name` | String |  | undefined | Name of the input |
| `placeholder` | String |  | undefined | Placeholder while empty |
| `prefix` | String |  | undefined | Text before the number, e.g. a unit (`'≈'`, `'$'`); not part of the value, read with it by screen readers |
| `readonly` | Boolean |  | false | Shows the value without changing it |
| `roundness` | String |  | 'sm' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `rules` | Array |  | [] | Validation rules for the number (`min`/`max` as rules show a message, the props only stop the buttons and clamp), checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`), objects (`{ min: 18, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `size` | String |  | 'sm' | Component size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `step` | Number |  | 1 | The step of the buttons and arrow keys; values off the step grid go to the next step in the direction. Its decimals are always shown |
| `suffix` | String |  | undefined | Text after the number, e.g. a unit (`'kg'`, `'°C'`); not part of the value, read with it by screen readers |
| `text-field-props` | Object |  | {} | More props for the [text field](https://bcq-ui.brandcompete.com/forms/text-field/), e.g. `{ borderWidth: 2 }` |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change |
| `width` | String |  | undefined | CSS width when not `block` |
| `x-align` | String |  | 'left' | Alignment of the number: `'left'`, `'center'` or `'right'` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | Number | Emitted on updating the `v-model:value` |
| `change` | Number \| null | Emitted when the value is final and differs from the last one: on Enter or focus out after typing, on every key step, after a button press (once a held button is released), on clearing |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `increment(large)` | undefined | One step up, a large step with `true` |
| `decrement(large)` | undefined | One step down, a large step with `true` |
| `clear()` | undefined | Empties the field (`null`) |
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
        <!-- split buttons; holding one repeats, the arrow keys and PageUp/PageDown step too -->
        <bc-number-field v-model:value="quantity" label="Quantity" controls="split" x-align="center" :min="1" :max="99" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <!-- formatted with Intl.NumberFormat; typed text is read in the same format -->
        <bc-number-field v-model:value="price" label="Unit price" :min="0" :step="0.5" :format-options="{ style: 'currency', currency: 'EUR' }" @change="onChange" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <!-- percent: the value is a fraction (0.1 is 10 %) -->
        <bc-number-field v-model:value="discount" label="Discount" :min="0" :max="0.5" :step="0.05" :format-options="{ style: 'percent' }" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-1']">
        <!-- a unit next to the number; the value stays a plain number -->
        <bc-number-field v-model:value="weight" label="Parcel weight" suffix="kg" :min="0.1" :max="30" :step="0.1" />
      </bc-grid-col>
    </bc-grid>
    <p :class="['mt-4']">Total: {{ total }}</p>
    <p :class="['opacity-70']">{{ status }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      quantity: 2,
      price: 19.5,
      discount: 0.1,
      weight: 1.2,
      status: 'Change a value'
    }
  },
  computed: {
    total () {
      const total = (this.quantity || 0) * (this.price || 0) * (1 - (this.discount || 0))
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' }).format(total)
    }
  },
  methods: {
    // change: a final value (Enter, focus out, a step), not every keystroke
    onChange (value) {
      this.status = `Price changed to ${value}`
    }
  }
}
</script>
```
