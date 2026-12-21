# Mask (`v-mask`)

Docs: https://bcq-ui.brandcompete.com/directives/mask/

The `v-mask` [directive](https://bcq-ui.brandcompete.com/directives/) formats what users type into a plain `` (or the first input inside the element): `v-mask="'##.##.####'"` inserts the dots and skips characters that don't fit. The value is a pattern, a function of the text returning one, or `{ mask, case, placeholder }`. It works together with `v-model` on the same input, and a `mask-complete` event says when every character is filled. The [text field](https://bcq-ui.brandcompete.com/forms/text-field/) has the same as its `mask` prop.

## `v-mask`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `case` | String |  | undefined | With the object form: `'upper'` or `'lower'` changes the case of the letters filling the mask's tokens, e.g. an IBAN's country code |
| `mask` | String \| Function | yes | undefined | The pattern, given as the directive's value itself (`v-mask="'##.##.####'"`) or as `mask` of the object form: `#` a digit, `A` a letter, `N` a letter or digit, `*` any character, `\` makes the next character literal; every other character is inserted by the mask. A function gets the current text and returns the pattern. Digit-only string masks give the input `inputmode="numeric"`, unless it has an `inputmode` of its own |
| `placeholder` | String |  | undefined | With the object form: sets the input's `placeholder` to the pattern with every token replaced by this character, e.g. `'_'` gives `__.__.____` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `mask-complete` | CustomEvent | A bubbling DOM event on the input, dispatched when every character of the mask gets filled (`$event.detail` is `true`) or no longer is (`false`) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- the dots are inserted while typing; mask-complete says whether every digit is filled -->
    <label for="example-date" :class="['block', 'mb-1']">Date</label>
    <input id="example-date" v-model="date" v-mask="'##.##.####'" @mask-complete="dateComplete = $event.detail" :class="['example-input']" />
    <p :class="['mt-2', 'mb-4']">{{ JSON.stringify(date) }}, complete: {{ dateComplete }}</p>
    <!-- the object form: letters uppercase, the pattern as placeholder -->
    <label for="example-iban" :class="['block', 'mb-1']">IBAN</label>
    <input id="example-iban" v-model="iban" v-mask="{ mask: 'AA## NNNN NNNN NNNN NNNN NN', case: 'upper', placeholder: '_' }" :class="['example-input']" />
    <p :class="['mt-2']">{{ JSON.stringify(iban) }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      date: '',
      dateComplete: false,
      iban: ''
    }
  }
}
</script>
<style>
.example-input
{
  width: 100%;
  max-width: 20rem;
  padding: 8px 10px;
  border: solid 1px rgba(128, 128, 128, 0.5);
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
}
</style>
```
