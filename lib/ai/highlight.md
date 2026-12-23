# Highlight (`bc-highlight`)

Docs: https://bcq-ui.brandcompete.com/content/highlight/

Marks the parts of a text that match a search, for search results, filtered lists, find-in-page and keyword spotting. Give it the `text` and a `query`: one phrase, every word on its own (`split-words`), or several terms, each in its own color. Matching ignores the case and, with `ignore-accents`, diacritics too, so "zurich" finds "Zürich"; `whole-word` skips matches inside longer words. The marks are native `<mark>` elements, and `active-index` with `scrollToMatch()` builds find next / previous.

## `<bc-highlight>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:active-index` | Number |  | undefined | Index of the match marked as the current one (e.g. find next / previous), drawn in `active-variant` and `aria-current`; while it is bound, a click on a mark makes that match the current one |
| `active-variant` | String |  | solid | Color variant of the current match |
| `case-sensitive` | Boolean |  | false | Matches only the same upper and lower case |
| `color` | String |  | caution | Color of the marks |
| `ignore-accents` | Boolean |  | false | Ignores accents and other diacritics: `munchen` finds `München` and the other way round |
| `min-length` | Number |  | 1 | Terms shorter than this are not marked, e.g. while the first letters of a search are typed |
| `query` | String\|Array |  | '' | What to mark: a string, or an array of strings and `{ text, color, variant }` objects (a color and variant per term). Where terms overlap, the longest one wins |
| `roundness` | String |  | xs | Roundness of the marks |
| `split-words` | Boolean |  | false | Marks every word of the query on its own, not only the whole phrase |
| `tag` | String |  | span | Root element, e.g. `p` or `div` |
| `text` | String |  | '' | The text to mark the matches in (plain text: HTML is shown as text) |
| `variant` | String |  | soft | Color variant of the marks |
| `whole-word` | Boolean |  | false | Marks only matches that are whole words |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:active-index` | Number | Emitted on updating the `v-model:active-index` (a click on another mark) |
| `mark-click` | Object | A mark was clicked: `{ text, index, term, active, $event }` |
| `matches` | Array | The matches changed (also on mounting): `[{ text, start, end, term, index }]`, `start`/`end` being positions in `text` |

### Slots

| Slot | Description |
| --- | --- |
| `mark` | Content of a mark. Scope: `{ text, index, term, active }` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `scrollToMatch(index, options)` | undefined | Scrolls a match into view (`options`: those of `scrollIntoView()`, by default `{ block: 'nearest', behavior: 'smooth' }`) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-text-field v-model:value="query" label="Search" clearable />
    <bc-highlight
      tag="p"
      :text="text"
      :query="query"
      :min-length="2"
      ignore-accents
      split-words
      @matches="matches => count = matches.length" />
    <p :class="['text-sm']">{{ count }} matches</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      query: 'cafe paris',
      count: 0,
      text: 'We met at a small café in Paris, then took the train to Zürich and had coffee at another Café near the lake.'
    }
  }
}
</script>
```
