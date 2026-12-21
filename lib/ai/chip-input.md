# Chip Input (`bc-chip-input`)

Docs: https://bcq-ui.brandcompete.com/forms/chip-input/

The `chip-input` component collects a list of short values, such as tags, keywords or email addresses, and shows each one as a [chip](https://bcq-ui.brandcompete.com/ui/chip/) in front of a [text field](https://bcq-ui.brandcompete.com/forms/text-field/). Type a value and press Enter or comma to add it, paste a whole list at once, remove chips with their dismiss icon or Backspace, and double-click one to edit it. The chips are bound with `v-model:chips`; duplicates, a maximum and your own `validate` rules are covered too.

## `<bc-chip-input>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:chips` | Array |  | [] | The chips, an array of strings. The component keeps its own copy, so a plain `:chips` binding sets the initial chips; bind it with `v-model:chips` to get the changes back |
| `allow-duplicates` | Boolean |  | false | Allows the same chip more than once. Without it, a value that is already a chip isn't added and stays in the field. Values are compared after trimming |
| `case-sensitive` | Boolean |  | true | Compares the values case-sensitively when looking for duplicates. Set it to `false` to treat e.g. `Vue` and `vue` as the same chip |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), used for the [chips](https://bcq-ui.brandcompete.com/ui/chip/) |
| `disabled` | Boolean |  | false | Sets the component to disabled: it can't be clicked or focused |
| `dismissible` | Boolean |  | true | Shows a dismiss icon on every chip, and lets Backspace in the empty field remove the last chip |
| `editable` | Boolean |  | true | Lets the user edit a chip by double-clicking it: its text goes back into the field (the chip is dimmed meanwhile), and a separator key saves it in place, with the same duplicate and `validate` checks as a new chip. Emptying the text removes the chip, Escape cancels the editing |
| `error` | Boolean |  | false | Shows the field, the label and the hint in the error state, e.g. when a form's validation fails |
| `font-size` | String |  | 'sm' | Font size of the chips, one of the text size [typography](https://bcq-ui.brandcompete.com/content/typography/) CSS classes |
| `hint` | String |  | undefined | Smaller text under the component. While a value refused by `validate` is in the field, its message is shown instead |
| `icon` | String |  | 'tag-multiple' | [Icon](https://bcq-ui.brandcompete.com/ui/icon/) on the left of the text field, without the provider prefix. Set it to an empty string to hide it. Change it together with `icon-provider` |
| `icon-provider` | String |  | 'mdi' | Component [icons](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `inert` | Boolean |  | false | Applies the HTML `inert` attribute |
| `label` | String |  | undefined | Label above the component |
| `labels-uppercase` | Boolean |  | false | Sets the label and the hint to uppercase |
| `max` | Number |  | undefined | The maximum number of chips; without it there is no limit. Once it is reached, typed values stay in the field and pasted values are dropped |
| `placeholder` | String |  | 'Type and press Enter...' | Placeholder of the text field |
| `readonly` | Boolean |  | false | Shows only the chips, without the text field and the dismiss icons, e.g. to display the values of a saved form. Label and hint are still shown |
| `rules` | Array |  | [] | Validation rules for the array of chips (`minItems`, `maxItems`; the `validate` prop checks each chip before adding it), checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`, `'email'`), objects (`{ minLength: 3, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `separators` | Array |  | ['Enter', ','] | The keys that turn the typed text into a chip, as [KeyboardEvent.key](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key) values, e.g. `'Enter'`, `'Tab'`, `','` or `';'`. A separator key is never typed into the field. The single-character ones, line breaks and tabs also split pasted text into several chips |
| `validate` | Function |  | undefined | Called with the value and the current chips before a chip is added: return `true` to add it, `false` or an error message to refuse it, e.g. `value => value.includes('@') \|\| 'Not an email address'`. A refused typed value stays in the field and its message is shown in place of the hint, in the error state, until the user types again; refused pasted values are dropped |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change, so the message goes once the value is fixed |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants, used for the chips |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:chips` | Array | Emitted on updating the `v-model:chips`, with a new array |
| `add` | String, Number | Emitted for every added chip, with the chip and its index |
| `edit` | String, Number, String | Emitted when an edited chip is saved, with the new chip, its index and the previous chip |
| `remove` | String, Number | Emitted when a chip is removed (with its dismiss icon or Backspace), with the chip and the index it had |
| `default` | Default | Default JavaScript events |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `validateField()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the chips are valid (the other fields call it `validate()`, which is the name of a prop here) |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |
| `focus()` | undefined | Focuses the field for new chips |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-chip-input v-model:chips="tags" label="Tags" hint="Press Enter or comma to add, double-click a chip to edit" :class="['mb-4']" @add="log(`added ${$event}`)" @remove="log(`removed ${$event}`)" />
    <bc-chip-input v-model:chips="emails" label="Invite by email" icon="email" color="info" variant="soft" :max="5" :separators="['Enter', ',', ' ']" :validate="validateEmail" :case-sensitive="false" placeholder="name@example.com" :class="['mb-4']" />
    <bc-chip-input :chips="['admin', 'billing']" label="Roles (read only)" readonly />
    <p :class="['mt-4', 'opacity-70']">Tags: {{ tags.join(', ') || '-' }}</p>
    <p :class="['opacity-70']">Last change: {{ lastChange || '-' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      tags: ['vue', 'design-system'],
      emails: ['anna@example.com'],
      lastChange: null
    }
  },
  methods: {
    log (text) {
      this.lastChange = text
    },
    // true accepts, a string refuses and is shown as the error
    validateEmail (chip) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(chip) || 'Not a valid email address'
    }
  }
}
</script>
```
