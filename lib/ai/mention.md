# Mention (`bc-mention`)

Docs: https://bcq-ui.brandcompete.com/forms/mention/

The `mention` [component](https://bcq-ui.brandcompete.com/forms/) adds @mentions to a [text field](https://bcq-ui.brandcompete.com/forms/text-field/), single-line or `multiline`: typing the trigger opens a menu of names right at the caret, filtered as the user goes on typing. Arrow keys move through it, Enter or Tab inserts the name, Escape closes it. Names come from a list (one per trigger, e.g. `@` for people and `#` for topics) or from a server through `load-items`. The field keeps its own props and `v-model`, and the mention stays plain text, as `@anna`.

## `<bc-mention>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | String |  | primary | The UI color of the active suggestion |
| `debounce` | Number |  | 250 | Milliseconds without typing before `load-items` runs (and the `search` event, while `loading`); fixed `items` are searched at once |
| `disabled` | Boolean |  | false | Turns the suggestions off (the field stays usable) |
| `filter` | Boolean\|Function |  | true | `true` filters the items by the typed name (its label, value and `subTitle`; accents and case ignored, the best matches first), `false` shows them as they are, a function `(item, query, trigger) => Boolean` decides itself. Loaded items (`load-items`) are never filtered by the built-in filter |
| `highlight` | Boolean |  | true | Highlights the typed name in the suggestions |
| `icon-provider` | String |  | mdi | The icon font of the items' `icon` |
| `item-text` | Function |  | item => label | Returns a suggestion's shown text; by default strings as they are, objects' `label`, `text` or `value` |
| `item-value` | Function |  | item => value | Returns the text inserted after the trigger; by default strings as they are, objects' `value`, `label` or `text` |
| `items` | Array\|Object |  | [] | The suggestions: strings or objects (`{ value, label, avatar, icon, subTitle, disabled }`: `avatar` an image URL, `subTitle` a faded text on the right). An object of lists keyed by trigger (`{ '@': users, '#': tags }`) gives each trigger its own |
| `labels` | Object |  | {} | Built-in texts, merged over the defaults: `{ suggestions: 'Suggestions', loading: 'Loading…', noResults: 'No results', result: '1 suggestion', results: '{count} suggestions' }` (`suggestions` names the list; `result` and `results` are announced to screen readers) |
| `load-items` | Function |  | undefined | Loads the suggestions: `(query, trigger) => items` or a Promise of them. Runs after `debounce`, shows the loading state meanwhile, and drops answers to older queries; a rejection emits `error` |
| `loading` | Boolean |  | false | Shows the loading state, for suggestions loaded by the app itself (on the `search` event) |
| `max-results` | Number |  | 8 | The most suggestions shown; 0 for all |
| `min-chars` | Number |  | 0 | The characters to type after the trigger before suggestions show; 0 shows them right after it |
| `placement` | String |  | bottom-start | Where the suggestions open next to the trigger, as [popover](https://bcq-ui.brandcompete.com/ui/popover/) placements (they flip when there is no room) |
| `popover-props` | Object |  | {} | More props for the suggestions' `bc-popover` |
| `roundness` | String |  | sm | The panel's corner radius |
| `trigger` | String\|Array |  | @ | The character (or characters) starting a mention, e.g. `['@', '#']`. It counts at the start of the text or after a space or an opening bracket or quote, so `mail@example.com` opens nothing; a space after it ends the mention |
| `visible-items` | Number |  | 6 | The suggestions visible before the list scrolls |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `select` | Object | Emitted after a suggestion was inserted, with `{ item, trigger, query, text }` (`text`: what was inserted, e.g. `@anna`) |
| `search` | Object | Emitted with `{ query, trigger }` when the typed name changes: load suggestions here and pass them as `items` (with `:filter="false"` and `loading`) |
| `error` | Any | Emitted when the Promise of `load-items` rejects |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The field: a [bc-text-field](https://bcq-ui.brandcompete.com/forms/text-field/), single-line or `multiline` (any input or textarea works) |
| `item` | A suggestion, given `{ item, label, segments, active, index, trigger }` (`segments`: the label split into `{ text, match }` parts for highlighting) |
| `loading` | The text while suggestions load |
| `no-results` | The text when nothing matches, given `{ query, trigger }` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `insert(item)` | undefined | Replaces the mention being typed with the item, as picking it does |
| `close()` | undefined | Hides the suggestions |
| `focus()` | undefined | Focuses the field |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-mention :trigger="['@', '#']" :items="{ '@': users, '#': topics }" @select="picked = $event.text">
      <bc-text-field v-model:value="comment" label="Comment" hint="Type @ for a teammate, # for a topic" multiline :rows="4" />
    </bc-mention>
    <p :class="['mt-2', 'opacity-70']">Last mention: {{ picked }}</p>
    <bc-mention :items="users" :class="['mt-4']">
      <bc-text-field v-model:value="title" label="Task" placeholder="e.g. Review the logo with @anna" />
    </bc-mention>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      comment: '',
      title: '',
      picked: null,
      users: [
        { value: 'anna', label: 'Anna Berg', subTitle: 'Design', icon: 'account-circle-outline' },
        { value: 'ben', label: 'Ben Novak', subTitle: 'Backend', icon: 'account-circle-outline' },
        { value: 'chloe', label: 'Chloé Martin', subTitle: 'Product', icon: 'account-circle-outline' },
        { value: 'david', label: 'David Ivanov', subTitle: 'Frontend', icon: 'account-circle-outline' },
        { value: 'elena', label: 'Elena Petrova', subTitle: 'QA', icon: 'account-circle-outline' }
      ],
      topics: ['design', 'frontend', 'backend', 'release', 'bug']
    }
  }
}
</script>
```
