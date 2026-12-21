# Global Defaults (`app.use(BcqUi, options)`)

Docs: https://bcq-ui.brandcompete.com/api/global-defaults/

The options of `app.use(BcqUi, options)` set the app's defaults once instead of on every tag: a `locale` for every calendar, picker and number field, validation `ruleMessages`, and `defaults` for any prop of any component, by name or with `'*'` for every component that has it, e.g. `{ '*': { roundness: 'sm' }, BcTextField: { clearable: true } }`. A prop set on a tag always wins, translated `labels` are merged under a tag's own, and components inside others get them too. Apps using auto-import pass the same options to `app.use(BcqDefaults, options)`.

## `app.use(BcqUi, options)`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `locale` | String |  |  | The `locale` of every component that has one ([calendar](https://bcq-ui.brandcompete.com/ui/calendar/), the date and time pickers, [number field](https://bcq-ui.brandcompete.com/forms/number-field/), ...) unless its tag or `defaults` set one; without it, the browser's |
| `theme` | Object |  |  | Base colors (or a `createTheme()` result), applied to the page at startup: `{ primary: '#3366ff', brand: '#ff6a00' }`, see the [theme builder](https://bcq-ui.brandcompete.com/api/theme-builder/) |
| `rule-messages` | Object |  |  | [Validation](https://bcq-ui.brandcompete.com/forms/text-field/) messages by rule for every field (`required`, `email`, `min`, `max`, `minLength`, `maxLength`, `minItems`, `maxItems`, `pattern`, `minStrength`, `invalid`, and `checking`, shown while a slow check runs), with `{name}` placeholders; an [async form](https://bcq-ui.brandcompete.com/forms/async-form/)'s `rule-messages` and a rule's own `message` still win |
| `defaults` | Object |  |  | Prop defaults by component, `{ BcBtn: { roundness: 'sm' }, 'bc-text-field': { clearable: true } }` (either name form, props camelCase or kebab-case), and `'*'` for every component that has the prop. Used wherever the tag doesn't set the prop, also for the components inside others (a date picker's calendar). `labels` are merged under a tag's own `labels`, so a tag can change one text and keep the rest. Function props can't get a default |

### Methods

| Method | Returns | Description |
| --- | --- | --- |
| `BcqDefaults` | Plugin | A named export: the same options for an app without `app.use(BcqUi)` (auto-import), `app.use(BcqDefaults, options)`. Calling both merges the options |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <!-- in your own app the options go to app.use(BcqUi, options) in main.js; here a second app shows them -->
  <bc-container :class="['p-4']">
    <div ref="preview" />
  </bc-container>
</template>
<script>
import { createApp, h } from 'vue'
import BcqUi, { BcBtn, BcDatePicker, BcNumberField, BcTextField } from '@martin.ivanov.brandcompete/bcq-ui'

// no tag below sets roundness, size or locale: they come from the app's defaults
const Form = {
  data () {
    return { name: '', date: '2026-12-24', amount: 1250.5 }
  },
  render () {
    return h('div', { class: ['flex', 'flex-column', 'gap-3'] }, [
      h(BcTextField, { label: 'Name', value: this.name, 'onUpdate:value': value => { this.name = value } }),
      h(BcDatePicker, { label: 'Start date', value: this.date, 'onUpdate:value': value => { this.date = value } }),
      h(BcNumberField, { label: 'Budget', value: this.amount, formatOptions: { style: 'currency', currency: 'EUR' }, 'onUpdate:value': value => { this.amount = value } }),
      h('div', [h(BcBtn, null, () => 'Save')])
    ])
  }
}

export default {
  name: 'PageExample',
  mounted () {
    this.app = createApp(Form)
    this.app.use(BcqUi, {
      locale: 'de-DE',
      defaults: {
        '*': { roundness: 'sm' },
        BcTextField: { size: 'md', clearable: true }
      }
    })
    this.app.mount(this.$refs.preview)
  },
  beforeUnmount () {
    this.app.unmount()
  }
}
</script>
```
