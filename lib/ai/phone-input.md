# Phone Input (`bc-phone-input`)

Docs: https://bcq-ui.brandcompete.com/forms/phone-input/

The `phone-input` [form component](https://bcq-ui.brandcompete.com/forms/) takes phone numbers from all over the world. The country is chosen from a searchable list, or recognized when a number with its dial code is typed or pasted, and the digits are grouped the way that country writes them. The value is always the whole international number, e.g. `+4915123456789`, ready to store or call. Numbers of an impossible length are refused, and the country names come in the visitor's language. The countries' data is a separate import, so only apps that need it load it.

## `<bc-phone-input>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:country` | String |  | undefined | The country as ISO code (`DE`). It follows the number when one with a dial code is typed, pasted or set. Without one: the region of `locale`, then the visitor's browser region |
| `v-model:value` | String |  | '' | The whole number in E.164 form (`+4915123456789`), `''` without one. Unfinished numbers are emitted too; see `validate-number` |
| `autocomplete` | String |  | 'tel' | The input's `autocomplete` attribute |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `clearable` | Boolean |  | false | Shows a button emptying the number; the country stays |
| `color` | String |  | 'primary' | Color of the active country in the list. One of the UI [colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `countries` | Array |  | [] | The countries to choose from, as ISO codes (`['DE', 'AT', 'CH']`); empty for all in `numbering`. With only one, its dial code is shown without a list |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `error` | Boolean |  | false | Marks the field invalid |
| `flags` | Boolean |  | false | Shows [flags](https://bcq-ui.brandcompete.com/ui/flag/) instead of the ISO codes; needs the flag-icons stylesheet in the page |
| `hint` | String |  | undefined | A text below the field; a failed rule's message replaces it |
| `icon-open` | String |  | 'chevron-down' | Icon of the country button |
| `icon-provider` | String |  | 'mdi' | The [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider` |
| `icon-search` | String |  | 'magnify' | Icon of the search field |
| `icon-unknown` | String |  | 'earth' | Icon shown while no country is known |
| `inert` | Boolean |  | false | Sets the HTML `inert` attribute: the component can't be clicked or focused, without the disabled look |
| `label` | String |  | undefined | The label of the field |
| `labels` | Object |  | {} | Texts, merged over the defaults: `{ clear: 'Clear', countries: 'Countries', country: 'Country: {country} ({dialCode})', invalid: 'Enter a valid phone number', noCountry: 'Choose a country', noResults: 'No countries found', search: 'Search' }` |
| `labels-uppercase` | Boolean |  | false | Shows the label in capital letters |
| `locale` | String |  | undefined | The language of the country names (`de-DE`), the browser's by default; its region is the first country |
| `name` | String |  | undefined | The `name` of a hidden input with the whole number, for native forms |
| `numbering` | Object |  | {} | The countries' numbering data. The component contains none: import `PHONE_COUNTRIES` (every country) from `bcq-ui/phone-countries`, or pass your own by ISO code, `{ DE: { dialCode: '49', trunkPrefix: '0', lengths: '4-13', example: '15123456789', groups: [['3 4,8', '1']] } }`; only `dialCode` is required. It can arrive later, e.g. from a dynamic import. Without it the field takes numbers with a dial code, without a country list or grouping |
| `placeholder` | String |  | undefined | Text of the empty field; an example number of the country by default |
| `placement` | String |  | 'bottom-start' | Where the list opens, see the [popover](https://bcq-ui.brandcompete.com/ui/popover/) |
| `preferred-countries` | Array |  | [] | Countries shown first in the list, as ISO codes |
| `readonly` | Boolean |  | false | Shows the number without letting it be changed |
| `roundness` | String |  | 'sm' | One of the [roundness](https://bcq-ui.brandcompete.com/content/borders/) treatments |
| `rules` | Array |  | [] | Validation rules for the number, checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`, `'email'`), objects (`{ minLength: 3, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `size` | String |  | 'sm' | Font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-number` | Boolean |  | true | Checks, along with the `rules`, that the number has a length its country uses. It can't tell whether the number is in service |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on every change and on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change, so the message goes once the value is fixed |
| `visible-items` | Number |  | 7 | Number of countries visible in the list without scrolling |
| `width` | String |  | undefined | CSS width when `block` is off |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `change` | Object | Emitted on leaving the field, on Enter and on clearing, when the number has changed: `{ value: '+4915123456789', country: 'DE', dialCode: '+49', national: '1512 3456789', international: '+49 1512 3456789', valid: true }` |
| `update:country` | String | Emitted when the country changes, also when it is first determined |
| `update:value` | String | Emitted on updating the `v-model:value` |

### Slots

| Slot | Description |
| --- | --- |
| `country` | The content of the country button. Slot props: `country`, `dial-code`, `name` |
| `item` | A country in the list. Slot props: `country`, `name`, `dial-code`, `active` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `clear()` | undefined | Empties the number and focuses the field |
| `close()` | undefined | Closes the list of countries |
| `focus()` | undefined | Focuses the number field |
| `open()` | undefined | Opens the list of countries |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |
| `validate()` | Promise | Checks the number and the `rules` now and shows the first message; resolves to whether the value is valid |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-phone-input
      v-model:value="phone"
      v-model:country="country"
      :numbering="numbering"
      label="Phone"
      hint="Paste a number with a dial code, the country follows"
      :preferred-countries="['DE', 'AT', 'CH']"
      clearable
      @change="details = $event" />
    <p :class="['my-3']">Value: {{ phone }}, country: {{ country }}</p>
    <p v-if="details" :class="['my-3']">{{ details.international }} is {{ details.valid ? 'valid' : 'not valid' }}</p>
    <!-- only one country: its dial code, without a list -->
    <bc-phone-input v-model:value="office" :numbering="numbering" label="Office in France" :countries="['FR']" />
  </bc-container>
</template>
<script>
// the countries' data isn't part of the component; for the whole app at once:
// app.use(BcqUi, { defaults: { BcPhoneInput: { numbering: PHONE_COUNTRIES } } })
import { PHONE_COUNTRIES } from '@martin.ivanov.brandcompete/bcq-ui/phone-countries'

export default {
  name: 'PageExample',
  data () {
    return {
      numbering: PHONE_COUNTRIES,
      phone: '+4915123456789',
      country: 'DE',
      details: null,
      office: ''
    }
  }
}
</script>
```
