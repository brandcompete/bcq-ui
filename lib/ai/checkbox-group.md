# Checkbox Group (`bc-checkbox-group`)

Docs: https://bcq-ui.brandcompete.com/forms/checkbox-group/

The `checkbox-group` [component](https://bcq-ui.brandcompete.com/forms/) is the multiple choice counterpart of the [radio group](https://bcq-ui.brandcompete.com/forms/radio-group/): a list of [checkboxes](https://bcq-ui.brandcompete.com/forms/checkbox/) built from `items`, whose checked values are one array in `v-model:value`. Checkboxes stack or sit in a row, and an optional "select all" checkbox on top checks or clears them all, showing a partly checked state in between. Single items can be disabled, keeping their state, and `max` limits how many can be checked at once.

## `<bc-checkbox-group>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | Array |  | [] | The values of the checked items, in the items' order (values no item has are kept at the end) |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `icon-checked` | String |  | 'checkbox-marked-outline' | Icon of a checked item |
| `icon-indeterminate` | String |  | 'checkbox-intermediate' | Icon of the select all checkbox while only some items are checked |
| `icon-provider` | String |  | 'mdi' | The [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider` |
| `icon-unchecked` | String |  | 'checkbox-blank-outline' | Icon of an unchecked item |
| `inert` | Boolean |  | false | Sets the HTML `inert` attribute: the group can't be clicked or focused, without the disabled look |
| `items` | Array |  | [] | The checkboxes: strings/numbers, or `{ value, label, disabled }` objects. A disabled item keeps its state, also when select all is clicked |
| `label-font-weight` | String |  | 'normal' | Font weight of the labels. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-weight treatments; the select all label is `semibold` while this is `normal` |
| `label-uppercase` | Boolean |  | false | Uppercase labels |
| `labels` | Object |  | {} | Texts, merged over the defaults: `{ selectAll: 'Select all' }` |
| `max` | Number |  | undefined | Maximum number of checked items: once reached, the unchecked items are disabled |
| `name` | String |  | undefined | The `name` of the checkboxes' inputs |
| `rules` | Array |  | [] | Validation rules for the array of checked values, checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`, `'email'`), objects (`{ minLength: 3, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `select-all` | Boolean |  | false | Adds a select all checkbox on top (vertical groups indent the items under it), indeterminate while only some items are checked. It checks or clears the enabled items; with `max`, it only checks them all when that stays within it |
| `size` | String |  | 'sm' | Font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on every change and on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change, so the message goes once the value is fixed |
| `vertical` | Boolean |  | true | Stacks the checkboxes; otherwise they are in a row |
| `x-align` | String |  | 'left' | Horizontal alignment: `left`, `center` or `right` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | Array | Emitted on updating the `v-model:value` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <p :class="['mb-2', 'font-semibold']">Toppings</p>
    <bc-checkbox-group v-model:value="toppings" aria-label="Toppings" :items="toppingItems" :select-all="true" />
    <p :class="['my-3', 'text-sm', 'opacity-70']">Selected: {{ toppings.join(', ') || 'none' }}</p>
    <bc-divider :class="['my-4']" />
    <p :class="['mb-2', 'font-semibold']">Pick up to two sides</p>
    <bc-checkbox-group v-model:value="sides" aria-label="Sides" :items="['Fries', 'Salad', 'Rice', 'Bread']" :max="2" :vertical="false" />
    <p :class="['mt-3', 'text-sm', 'opacity-70']">Selected: {{ sides.join(', ') || 'none' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      toppings: ['olives'],
      sides: [],
      toppingItems: [
        { value: 'mushrooms', label: 'Mushrooms' },
        { value: 'olives', label: 'Olives' },
        { value: 'peppers', label: 'Peppers' },
        { value: 'pineapple', label: 'Pineapple (sold out)', disabled: true }
      ]
    }
  }
}
</script>
```
