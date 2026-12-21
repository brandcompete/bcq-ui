# Autocomplete (`bc-autocomplete`)

Docs: https://bcq-ui.brandcompete.com/forms/autocomplete/

The `autocomplete` [component](https://bcq-ui.brandcompete.com/forms/) is a text field that suggests values while the user types. Suggestions come from a fixed list (`items`, filtered and highlighted, accents and case ignored) or are loaded from a server: `load-items` takes a function returning a Promise and handles the debounce, the loading state and out-of-order answers, while the `search` event lets the app load them itself. Any text can be kept, or only a suggestion with `free-text` turned off. It follows the WAI-ARIA combobox pattern: arrow keys, Enter and Escape, with the number of suggestions announced to screen readers.

## `<bc-autocomplete>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | String |  | undefined | The field's text: what is typed, or the label of the picked suggestion |
| `auto-select-first` | Boolean |  | false | Makes the first suggestion active, so Enter picks it |
| `block` | Boolean |  | true | Takes the full width; otherwise inline, `width` wide |
| `clearable` | Boolean |  | false | Shows a clear button in the field |
| `color` | String |  | primary | The UI color of the active suggestion |
| `debounce` | Number |  | 250 | Milliseconds without typing before the `search` event and `load-items` run |
| `disabled` | Boolean |  | false | Disables the field |
| `error` | Boolean |  | false | Shows the field in the error state |
| `filter` | Boolean\|Function |  | true | `true` filters `items` by the typed words (accents and case ignored, the best matches first), `false` shows them as they are (e.g. results filtered by a server), a function `(item, query) => Boolean` decides itself. Loaded items (`load-items`) are never filtered by the built-in filter |
| `free-text` | Boolean |  | true | Keeps any typed text. Without it, leaving the field or Enter keeps only a suggestion's label (typed in full, case and accents ignored, it is picked) and otherwise goes back to the last picked one |
| `highlight` | Boolean |  | true | Highlights the typed words in the suggestions |
| `hint` | String |  | undefined | The text under the field, also its description for screen readers |
| `icon` | String |  | undefined | An icon at the start of the field |
| `icon-provider` | String |  | mdi | The icon font |
| `inert` | Boolean |  | false | Makes the field inert |
| `item-text` | Function |  | item => label | Returns a suggestion's text; by default strings as they are, objects' `label`, `text` or `value` |
| `items` | Array |  | [] | The suggestions: strings or objects (`disabled: true` makes one unselectable) |
| `label` | String |  | undefined | The field's label, also its name for screen readers |
| `labels` | Object |  | {} | Built-in texts, merged over the defaults: `{ suggestions: 'Suggestions', loading: 'Loading…', noResults: 'No results', result: '1 suggestion', results: '{count} suggestions' }` (`suggestions` names the list without a `label`; `result` and `results` are announced to screen readers) |
| `labels-uppercase` | Boolean |  | false | Uppercase label and hint |
| `load-items` | Function |  | undefined | Loads the suggestions for the typed text: `query => items` or a Promise of them. Runs after `debounce`, shows the loading state meanwhile, and drops answers to older queries; a rejection emits `error` |
| `loading` | Boolean |  | false | Shows the loading state, for suggestions loaded by the app itself (e.g. on the `search` event) |
| `max-results` | Number |  | 10 | The most suggestions shown; 0 for all |
| `min-chars` | Number |  | 1 | The characters to type before suggestions show; with 0 they show when the field is pressed or ArrowDown is pressed |
| `name` | String |  | undefined | The input's name, for forms |
| `placeholder` | String |  | undefined | The field's placeholder |
| `placement` | String |  | bottom-start | Where the suggestions open, as [popover](https://bcq-ui.brandcompete.com/ui/popover/) placements |
| `popover-props` | Object |  | {} | More props for the suggestions' `bc-popover` |
| `readonly` | Boolean |  | false | Makes the field read-only |
| `roundness` | String |  | sm | The field's and the panel's corner radius |
| `rules` | Array |  | [] | Validation rules for the text, checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`, `'email'`), objects (`{ minLength: 3, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `size` | String |  | sm | The font size of the field and the suggestions |
| `text-field-props` | Object |  | {} | More props for the `bc-text-field` |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change, so the message goes once the value is fixed |
| `visible-items` | Number |  | 6 | The suggestions visible before the list scrolls |
| `width` | String |  | undefined | The width when not `block` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | String | Emitted on typing and picking a suggestion |
| `select` | Any | Emitted with the picked item (the raw string or object) |
| `change` | String | Emitted with the text when it is final (a suggestion picked, Enter, leaving the field, cleared) and differs from the last one |
| `search` | String | Emitted with the trimmed text after `debounce` ms without typing, once `min-chars` are typed: load suggestions here and pass them as `items` (with `:filter="false"` and `loading`) |
| `error` | Any | Emitted when the Promise of `load-items` rejects |

### Slots

| Slot | Description |
| --- | --- |
| `item` | A suggestion, given `{ item, label, segments, active, index }` (`segments`: the label split into `{ text, match }` parts for highlighting) |
| `loading` | The text while suggestions load |
| `no-results` | The text when nothing matches, given `{ query }` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `focus()` | undefined | Focuses the field |
| `open()` | undefined | Shows the suggestions, searching first if needed |
| `close()` | undefined | Hides the suggestions |
| `refresh()` | undefined | Searches again at once, without the debounce |
| `clear()` | undefined | Clears the text |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-autocomplete v-model:value="language" label="Language" :items="languages" clearable @select="picked = $event" />
        <p :class="['mt-2', 'opacity-70']">Picked: {{ picked }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-autocomplete
          v-model:value="city"
          label="City"
          hint="Searched on the free Open-Meteo geocoding API"
          :min-chars="2"
          :load-items="loadCities"
          :item-text="item => item.name">
          <template v-slot:item="{ item, segments }">
            <span :class="['flex', 'w-full']">
              <span><span v-for="(segment, index) in segments" :key="index" :class="[segment.match ? 'font-bold' : null]">{{ segment.text }}</span></span>
              <span :class="['ml-auto', 'pl-2', 'opacity-50']">{{ item.country }}</span>
            </span>
          </template>
        </bc-autocomplete>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
const CITIES_API = 'https://geocoding-api.open-meteo.com/v1/search'

export default {
  name: 'PageExample',
  data () {
    return {
      language: '',
      picked: null,
      languages: ['JavaScript', 'TypeScript', 'Python', 'Ruby', 'PHP', 'Java', 'Kotlin', 'C', 'C++', 'C#', 'Go', 'Rust', 'Swift', 'Dart', 'Elixir', 'Haskell'],
      city: ''
    }
  },
  methods: {
    loadCities (query) {
      return fetch(`${CITIES_API}?count=10&language=en&format=json&name=${encodeURIComponent(query)}`)
        .then(response => response.json())
        .then(data => data.results || [])
    }
  }
}
</script>
```
