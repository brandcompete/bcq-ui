# Radio Group (`bc-radio-group`, `bc-radio`)

Docs: https://bcq-ui.brandcompete.com/forms/radio-group/

A radio button is a graphical control element that allows the user to choose only one of a predefined set of mutually exclusive options. The singular property of a radio button makes it distinct from [checkboxes](https://bcq-ui.brandcompete.com/forms/checkbox/) or [switchers](https://bcq-ui.brandcompete.com/forms/switcher/), which allow more than one (or no) item to be selected and for the unselected state to be restored. Works great with our [async-form](https://bcq-ui.brandcompete.com/forms/async-form/) component.

## `<bc-radio-group>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | Number \| String |  | undefined | Radio group value model |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `label-font-weight` | String |  | 'normal' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `label-uppercase` | Boolean |  | false | Sets labels to uppercase |
| `icon-checked` | String |  | 'radiobox-marked' | Checked radio [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `icon-unchecked` | String |  | 'radiobox-blank' | Unchecked radio [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `name` | String | yes | undefined | Required radio group `name` attribute |
| `rules` | Array |  | [] | Validation rules for the value of the checked radio, checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`, `'email'`), objects (`{ minLength: 3, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `size` | String |  | 'sm' | Component size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on every change and on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change, so the message goes once the value is fixed |
| `vertical` | Boolean |  | true | Renders the radio buttons in a vertical or horizontal list |
| `x-align` | String |  | 'left' | Horizontal alignment, one of `left`, `center` or `right` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | Number \| String | Emitted on `v-model:value` change |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## `<bc-radio>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | String |  | undefined | Component label |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `v-model:value` | Number \| String |  | undefined | Component value |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |
| `update:value` | String \| Number | Emitted on updating the `v-model:value` |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <h4 :class="['mb-2']">Shipping</h4>
    <bc-radio-group v-model:value="shipping" name="shipping" :class="['mb-4']">
      <bc-radio v-for="option in shippingOptions" :key="option.value" :value="option.value" :label="option.label" :disabled="option.disabled" />
    </bc-radio-group>
    <h4 :class="['mb-2']">Billing cycle</h4>
    <bc-radio-group v-model:value="cycle" name="cycle" :vertical="false" size="md" label-font-weight="semibold">
      <bc-radio value="monthly" label="Monthly" />
      <bc-radio value="yearly" label="Yearly (2 months free)" />
    </bc-radio-group>
    <p :class="['mt-4', 'opacity-70']">Shipping: {{ shipping }}, billed {{ cycle }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      shipping: 'standard',
      cycle: 'monthly',
      shippingOptions: [
        { value: 'standard', label: 'Standard (3-5 days, free)' },
        { value: 'express', label: 'Express (1-2 days, 9.90 EUR)' },
        { value: 'pickup', label: 'Pick up in store' },
        { value: 'same-day', label: 'Same day (not available in your area)', disabled: true }
      ]
    }
  }
}
</script>
```
