# OTP Input (`bc-otp-input`)

Docs: https://bcq-ui.brandcompete.com/forms/otp-input/

The `otp-input` component is for one-time passwords and verification codes, such as the codes sent by SMS or email: one square [text field](https://bcq-ui.brandcompete.com/forms/text-field/) per character, bound with `v-model:value`. Typing moves to the next field, pasting fills them all, and `characters` decides what is accepted (digits by default, which also brings up the number keyboard on phones). Once every field is filled it emits `complete` with the code, the moment to verify it.

## `<bc-otp-input>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | Array |  | [] | The code, one character per field, e.g. `['1', '2', '3', '4']`; empty fields are empty strings. Join it to get the code as a string: `value.join('')`. The component keeps its own copy and emits a new array on every change |
| `autofocus` | Boolean |  | false | Focuses the first field when the component is mounted, for screens where the code is the only input |
| `border-width` | Number |  | 1 | Border thickness of the fields, as on the [text field](https://bcq-ui.brandcompete.com/forms/text-field/) |
| `characters` | String\|RegExp |  | 'numeric' | The characters the fields accept: `'numeric'` (`0-9`), `'alpha'` (`a-z`, `A-Z`), `'alphanumeric'` or `'any'` (any character but whitespace), or a RegExp tested against a single character, e.g. `/^[0-9A-F]$/`. A refused character isn't entered and shows its field, the label and the hint in the error state until the field gets a valid character or loses the focus. With `'numeric'`, phones show the number keyboard |
| `disabled` | Boolean |  | false | Sets the component to disabled: it can't be clicked or focused |
| `error` | Boolean |  | false | Shows all fields, the label and the hint in the error state, e.g. after the server rejected the code. Combine it with `clear()` to let the user try again |
| `field-label` | String |  | 'Character {index} of {length}' | What screen readers announce for each field (its `aria-label`); `{index}` and `{length}` are replaced with the field's position and the number of fields. Translate it for other languages. The label and the hint are announced as the fields' description |
| `font-size` | String |  | 'sm' | Font size of the fields and the separators, one of the text size [typography](https://bcq-ui.brandcompete.com/content/typography/) CSS classes |
| `hint` | String |  | undefined | Smaller text under the fields |
| `inert` | Boolean |  | false | Applies the HTML `inert` attribute |
| `label` | String |  | undefined | Label above the fields |
| `labels-uppercase` | Boolean |  | false | Sets the label and the hint to uppercase |
| `length` | Number |  | 4 | The number of fields, i.e. the length of the code |
| `mask` | Boolean |  | false | Hides the entered characters, like a password field |
| `placeholder` | String |  | '○' | Placeholder of every empty field |
| `readonly` | Boolean |  | false | Shows the code without letting it be changed, e.g. a recovery code to copy: the fields can still be focused, selected and copied, but typing, pasting, Backspace and Delete do nothing |
| `roundness` | String |  | 'sm' | Corner roundness of the fields, one of the `border-radius` CSS classes in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/), e.g. `'none'`, `'lg'` or `'circle'` |
| `rules` | Array |  | [] | Validation rules for the code as one string (`minLength` tells whether every field is filled), checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`, `'email'`), objects (`{ minLength: 3, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `separator` | String |  | '–' | The character shown at the `separators` positions. Use the `separator` slot for anything else, e.g. an icon |
| `separators` | Array |  | [] | Positions after which a separator is shown, e.g. `[3]` between the 3rd and the 4th field of a six-digit code. Purely visual: separators aren't part of the value and can't be focused. Positions outside `1` to `length - 1` are ignored |
| `size` | String |  | '48px' | Width of every field, any CSS length; the fields are square |
| `uppercase` | Boolean |  | false | Turns typed and pasted letters into uppercase before they are checked and entered, for codes that aren't case-sensitive: `ab12` and `AB12` give the same value |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change, so the message goes once the value is fixed |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | Array | Emitted on updating the `v-model:value`, with a new array |
| `complete` | String | Emitted when every field is filled, with the code as a string, e.g. `'123456'`: the usual moment to submit or verify it. Emitted again when a character of a complete code is changed |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `separator` | Content of every separator instead of the `separator` character, with `{ index }`, the position after which it is shown |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `clear()` | - | Empties every field (emitting `update:value`), removes the error state of refused characters and focuses the first field, e.g. after a wrong code. Call it through a [template ref](https://vuejs.org/guide/essentials/template-refs.html), e.g. `this.$refs.otp.clear()` |
| `focus(index)` | - | Focuses the field with the zero-based `index`, the first one by default |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-otp-input ref="otp" v-model:value="code" :length="6" :separators="[3]" label="Verification code" hint="Sent to +49 151 •••• 4821" :error="error" :class="['mb-2']" @complete="verify" />
    <bc-container :class="['flex', 'gap-2', 'mb-4']">
      <bc-btn size="xs" variant="outline" icon-left="backspace" @click="reset">Clear</bc-btn>
    </bc-container>
    <p :class="['mb-4', 'opacity-70']">{{ status }}</p>
    <bc-otp-input v-model:value="pin" :length="4" label="PIN" mask characters="alphanumeric" uppercase roundness="full" size="40px" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      code: [],
      pin: [],
      error: false,
      status: 'Enter the 6-digit code (try 123456)'
    }
  },
  watch: {
    code () {
      this.error = false
    }
  },
  methods: {
    // complete gets the whole code as one string
    verify (value) {
      this.error = value !== '123456'
      this.status = this.error ? `${value} is not the right code` : 'Code verified'
    },
    reset () {
      this.$refs.otp.clear()
      this.status = 'Enter the 6-digit code (try 123456)'
    }
  }
}
</script>
```
