# Text Field (`bc-text-field`)

Docs: https://bcq-ui.brandcompete.com/forms/text-field/

Our `bc-text-field component` is an HTML input/textarea on steroids, designed to handle almost any text-entry scenario with a single, consistent API. It supports all common input types, including text, password, number, email, tel, date, datetime-local, month, etc., as well as multi-line textarea mode (with optional auto-resize). The date and time types use the browser's native pickers; for a consistent, styleable alternative, use the [date picker](https://bcq-ui.brandcompete.com/forms/date-picker/) (with ranges) or the [time picker](https://bcq-ui.brandcompete.com/forms/time-picker/); for numbers formatted for the locale (currency, percent, units), use the [number field](https://bcq-ui.brandcompete.com/forms/number-field/) instead of `type="number"`. Built-in left and right icons make it easy to add visual cues, actions, or status indicators without extra markup. The component provides a flexible, polished foundation for [forms](https://bcq-ui.brandcompete.com/forms/) and data-entry interfaces across your Vue applications.

## `<bc-text-field>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | String, Number |  | undefined | Input value |
| `autocomplete` | String |  | 'on' | Enable or disable browser's inbuilt autocomplete for HTML inputs. One of `'on'`, `'off'` or custom value |
| `autofocus` | Boolean |  | false | Move the focus into the input when mounted |
| `auto-resize` | Boolean |  | false | Auto resize input when `multiline` prop is set to `true` |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `border-width` | Number |  | 1 | Input border thickness |
| `caps-lock-warning` | Boolean |  | false | Shows `labels.capsLock` under the field while Caps Lock is on and the field has the focus (read from the key events, so it shows from the first key press), announced to screen readers |
| `clearable` | Boolean |  | false | Show "x" icon (configurable via the `icon-clear` prop) that when clicked clears the input |
| `cols` | Number |  | undefined | HTML `cols` attribute when `multiline` prop is set to `true` |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `error` | Boolean |  | false | Apply the CSS class set as `error-css-class` prop |
| `error-css-class` | String |  | 'bc-text-field-error' |  |
| `hint` | String \| Number |  | undefined | Optional component hint, rendered at the bottom |
| `icon-align` | String |  | 'middle' | Icons alignment (one of `'top'`, `'middle'`, `'bottom'` or `'baseline'`) |
| `icon-caps-lock` | String |  | 'apple-keyboard-caps' | [Icon](https://bcq-ui.brandcompete.com/ui/icon/) of the Caps Lock warning (check the `caps-lock-warning` prop) |
| `icon-clear` | String |  | 'close' | Clearable [icon](https://bcq-ui.brandcompete.com/ui/icon/) (check the `clearable` prop) |
| `icon-cursor` | String |  | 'default' | Left and right icons cursor style (`'default'`, `'pointer'`, etc.) |
| `icon-left` | String |  | undefined | Optional left icon |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `icon-reveal` | String |  | 'eye' | Icon for the `reveal` prop it `type` is `'password'` |
| `icon-right` | String |  | undefined | Optional right icon |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `label` | String \| Number |  | undefined | Optional component label, rendered at the top |
| `labels` | Object |  | {} | Texts merged over the defaults (so a partial object works, e.g. for translations): `{ capsLock: 'Caps Lock is on', clear: 'Clear', strength: 'Strength: {level}', strengthLevels: ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'] }`: the Caps Lock warning, the name of the clear button, the strength meter's text and its five levels |
| `labels-uppercase` | Boolean |  | false | Sets the `label` and `hint` prop values to uppercase |
| `mask` | String \| Function |  | undefined | Input mask for the text-like types (`'text'`, `'tel'`, `'search'`, `'url'`, `'password'`), not `multiline`: `#` a digit, `A` a letter, `N` a letter or digit, `*` any character, `\` makes the next character literal; every other character is inserted by the mask, e.g. `'##.##.####'`. Characters that don't fit are skipped, pasted formatted text is accepted. A function gets the current text and returns the pattern, for masks that depend on the input (e.g. card types) |
| `mask-case` | String |  | undefined | With a `mask`: `'upper'` or `'lower'` changes the case of the letters filling the mask's tokens while typing or pasting, e.g. an IBAN's country code; a value set from outside is shown in that case and emitted so with the next change |
| `mask-placeholder` | String |  | undefined | With a `mask` and no `placeholder`: shows the pattern with every token replaced by this character, e.g. `'_'` gives `__.__.____` |
| `max-length` | Number |  | undefined | HTML `maxlength` attribute: the maximum number of characters, for the text-like input types and `multiline` |
| `min-height` | String |  | undefined | Optional height of the component of `multiline` is set to `true` |
| `min-length` | Number |  | undefined | HTML `minlength` attribute: the minimum number of characters, for the text-like input types and `multiline` |
| `multiline` | Boolean |  | false | Render the component as `textarea` |
| `name` | String |  | undefined | Optional input `name` attribute |
| `pattern` | String |  | undefined | Optional `pattern` attribute for input types that support it |
| `placeholder` | String |  | undefined |  |
| `readonly` | Boolean |  | false | Optional input `readonly` attribute |
| `resize` | String |  | 'none' | Make the `multiline` input resizable. One of `'none'`, `'both'`, `'horizontal'` or `'vertical'` |
| `reveal` | Boolean |  | false | Show a configurable "eye" icon for `type='password'` that unmasks the current value when pressed (check the `icon-reveal`) prop |
| `roundness` | String |  | 'sm' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `rows` | Number |  | undefined | HTML `rows` attribute when `multiline` prop is set to `true` |
| `rules` | Array |  | [] | Validation rules for the `v-model:value` text, checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`, `'email'`), objects (`{ minLength: 3, message: '...' }`, `{ minStrength: 2 }` for a password's strength level) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `size` | String |  | 'sm' | Component size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `strength` | Function |  | undefined | With `strength-meter`: a function of the value returning a score from 0 (very weak) to 4 (strong), e.g. a wrapper around zxcvbn; fractions move the bar between the levels, the level is the whole part; by default a built-in estimate (no dependencies) from the length, the variety of characters, repeated and sequential characters and common passwords |
| `strength-colors` | Array |  | ['danger', 'caution', 'success'] | [UI colors](https://bcq-ui.brandcompete.com/content/colors/) of the meter's gradient, from very weak to strong |
| `strength-meter` | Boolean |  | false | Shows a strength meter under the field: a bar filled up to the score as you type, in a gradient from red (very weak) over yellow to green (strong), and the level as text (`labels.strength`), e.g. for a new password with `type="password"` and `autocomplete="new-password"`. The level is part of the input's description and announced when it changes. To require a level, add the `{ minStrength: 2 }` rule (it uses the same `strength` function) |
| `spellcheck` | Boolean |  | false | Enable or disable browser's inbuilt spellcheck for HTML inputs. One of `'on'`, `'off'` or custom value |
| `touched-css-class` | String |  | 'bc-text-field-touched' | Default or user-defined touched CSS class |
| `unmasked-value` | Boolean |  | false | With a `mask`: `v-model:value` holds only the typed characters, without the characters the mask inserts (`'4917012345'` instead of `'+49 170 12345'`); the value from outside may be either |
| `type` | String |  | 'text' | Input type, one of `'text'`, `'date'`, `'datetime-local'`, `'email'`, `'month'`, `'number'`, `'password'`, `'search'`, `'tel'`, `'time'`, `'url'` or `'week'` |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change, so the message goes once the value is fixed |
| `width` | String |  | undefined | Component CSS `width` in any supported value |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | String | Triggered on `v-model:value` update |
| `default` | Default | Default JavaScript events |
| `focusin` | User defined | Triggered on input focus-in |
| `focusout` | User defined | Triggered on input focus-out |
| `icon-left-click` | User defined | Triggered on left icon click |
| `icon-right-click` | User defined | Triggered on right icon click |
| `keyup` | User defined | Triggered on input key-up |
| `keydown` | User defined | Triggered on input key-down |
| `mask-complete` | Boolean | With a `mask`: emitted when every character of the mask gets filled (`true`) or no longer is (`false`) |
| `strength-change` | Number | With `strength-meter`: emitted when the score changes, from 0 (very weak) to 4 (strong), `null` when the field is emptied |

### Slots

| Slot | Description |
| --- | --- |
| `top` | Top slot |
| `right` | Right slot |
| `bottom` | Bottom slot |
| `left` | Left slot |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `isMaskComplete()` | Boolean | Whether a `mask` is set and every character of it is filled |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-text-field v-model:value="name" label="Full name" placeholder="Jane Doe" icon-left="account" clearable />
        <p :class="['mt-2', 'opacity-70']">Value: {{ name || '-' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-text-field v-model:value="email" type="email" label="Email" icon-left="email-outline" :error="!emailValid" :hint="emailValid ? 'We never share your email' : 'Enter a valid email address'" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <!-- a new password: strength meter and Caps Lock warning -->
        <bc-text-field v-model:value="password" type="password" label="Password" hint="At least 8 characters" autocomplete="new-password" :min-length="8" reveal strength-meter caps-lock-warning :rules="[{ minStrength: 2 }]" @strength-change="strength = $event" />
        <p :class="['mt-2', 'opacity-70']">Strength score: {{ strength === null ? '-' : strength }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <!-- the mask formats the typed digits -->
        <bc-text-field v-model:value="phone" type="tel" label="Phone" mask="+49 ### #######" mask-placeholder="_" icon-left="phone" @mask-complete="phoneComplete = $event" />
        <p :class="['mt-2', 'opacity-70']">{{ phone || '-' }} {{ phoneComplete ? '(complete)' : '' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :class="['p-2']">
        <bc-text-field v-model:value="message" label="Message" placeholder="How can we help?" :max-length="200" :hint="`${message.length} / 200`" multiline auto-resize :rows="3" />
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      strength: null,
      name: 'Jane Doe',
      email: 'jane@example',
      password: '',
      phone: '',
      phoneComplete: false,
      message: ''
    }
  },
  computed: {
    emailValid () {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email)
    }
  }
}
</script>
```
