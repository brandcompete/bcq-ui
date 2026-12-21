# Switcher (`bc-switcher`)

Docs: https://bcq-ui.brandcompete.com/forms/switcher/

The `switcher` is an on/off selection control component, similar to the [checkbox](https://bcq-ui.brandcompete.com/forms/checkbox/), allowing users to toggle a single option. This component must be used with the `v-model:checked` prop as it does not maintain its own state: a click emits `update:checked` with the new value, and the switch moves only when the bound value changes. Works great with our [async-form](https://bcq-ui.brandcompete.com/forms/async-form/) component.

It renders a hidden native checkbox inside a `<label>`, so clicking the label toggles it too and the `name` prop works in regular forms. Unlike the checkbox it is a `block` element by default; set `block` to `false` to place several switchers on one line. Its label is styled with `label-font-size`, `label-font-weight`, `label-uppercase` and `label-truncate`.

## `<bc-switcher>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:checked` | Boolean |  | false | Checked (on) state |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `label` | String |  | undefined | Component label, shown to the right of the switch |
| `label-font-size` | String |  | 'sm' | Label font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `label-font-weight` | String |  | 'normal' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `label-truncate` | Boolean |  | false | Truncate a label that doesn't fit on one line with an ellipsis |
| `label-uppercase` | Boolean |  | false | Set the label to uppercase |
| `name` | String |  | undefined | Optional input `name` attribute |
| `rules` | Array |  | [] | Validation rules for the `checked` state (`required`: must be on), checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`, `'email'`), objects (`{ minLength: 3, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on every change and on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change, so the message goes once the value is fixed |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:checked` | Boolean | Emitted with the new checked state when the user toggles the switch |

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
    <bc-switcher v-model:checked="settings.notifications" label="Email notifications" :class="['mb-3']" />
    <bc-switcher v-model:checked="settings.newsletter" label="Monthly newsletter" label-font-weight="semibold" :class="['mb-3']" />
    <bc-switcher v-model:checked="settings.darkMode" label="Dark mode" label-uppercase label-font-size="xs" :class="['mb-3']" />
    <bc-switcher :checked="true" label="Required cookies (always on)" disabled :class="['mb-4']" />
    <bc-container :class="['flex', 'gap-4', 'mb-4']">
      <bc-switcher v-model:checked="wifi" label="Wi-Fi" :block="false" />
      <bc-switcher v-model:checked="bluetooth" label="Bluetooth" :block="false" />
    </bc-container>
    <p :class="['opacity-70']">Settings: {{ JSON.stringify(settings) }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      settings: {
        notifications: true,
        newsletter: false,
        darkMode: true
      },
      wifi: true,
      bluetooth: false
    }
  }
}
</script>
```
