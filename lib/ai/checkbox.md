# Checkbox (`bc-checkbox`)

Docs: https://bcq-ui.brandcompete.com/forms/checkbox/

The `checkbox` is a selection control component, similar to the [switcher](https://bcq-ui.brandcompete.com/forms/switcher/), allowing users to select a single option. This component must be used with the `v-model:checked` prop as it does not maintain its own state. Works great with our [async-form](https://bcq-ui.brandcompete.com/forms/async-form/) component.

## `<bc-checkbox>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:checked` | Boolean |  | false | Checked state |
| `v-model:indeterminate` | Boolean |  | false | Indeterminate state |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `icon-checked` | String |  | 'checkbox-marked-outline' | Checked [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `icon-indeterminate` | String |  | 'checkbox-intermediate' | Checked [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `icon-unchecked` | String |  | 'checkbox-blank-outline' | Unchecked [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `id` | String |  | undefined | Optional input `id` attribute |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `label` | String |  | undefined | Component label |
| `label-font-weight` | String |  | 'normal' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `label-uppercase` | Boolean |  | false | Set the label to uppercase |
| `name` | String |  | undefined | Optional input `name` attribute |
| `rules` | Array |  | [] | Validation rules for the `checked` state (`required`: must be checked), checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`, `'email'`), objects (`{ minLength: 3, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on every change and on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change, so the message goes once the value is fixed |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:checked` | Boolean | Emitted on updating the `v-model:checked` |
| `update:indeterminate` | Boolean | Emitted on updating the `v-model:indeterminate` |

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
    <!-- the parent is indeterminate while only some of the children are checked -->
    <bc-checkbox :checked="allChecked" :indeterminate="someChecked" label="All notifications" label-font-weight="semibold" @update:checked="toggleAll" />
    <bc-container :class="['pl-6', 'mb-4']">
      <bc-checkbox v-for="option in options" :key="option.name" v-model:checked="option.checked" :label="option.label" />
    </bc-container>
    <bc-checkbox v-model:checked="terms" label="I accept the terms of service" size="md" :class="['mb-2']" />
    <bc-checkbox :checked="true" label="Security alerts (always on)" disabled />
    <p :class="['mt-4', 'opacity-70']">Subscribed to: {{ subscribed.join(', ') || 'nothing' }}; terms {{ terms ? 'accepted' : 'not accepted' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      terms: false,
      options: [
        { name: 'comments', label: 'Comments on my posts', checked: true },
        { name: 'mentions', label: 'Mentions', checked: false },
        { name: 'newsletter', label: 'Weekly newsletter', checked: false }
      ]
    }
  },
  computed: {
    subscribed () {
      return this.options.filter(option => option.checked).map(option => option.label)
    },
    allChecked () {
      return this.subscribed.length === this.options.length
    },
    someChecked () {
      return this.subscribed.length > 0 && !this.allChecked
    }
  },
  methods: {
    toggleAll (checked) {
      this.options.forEach(option => {
        option.checked = checked
      })
    }
  }
}
</script>
```
