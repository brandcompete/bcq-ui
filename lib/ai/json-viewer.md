# JSON Viewer (`bc-json-viewer`)

Docs: https://bcq-ui.brandcompete.com/ui/json-viewer/

Shows an object, an array or any other JSON value as a tree you can fold, for API responses, webhook payloads, log entries and settings. `query` marks matching keys and values and opens the way to them. Values can be copied from each row, long lists are shown in steps (`page-size`), and the `value` slot shows dates or links your way. The keyboard works as in a file tree, and screen readers announce the levels. To compare two versions, see the [diff viewer](https://bcq-ui.brandcompete.com/ui/diff-viewer/).

## `<bc-json-viewer>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `copyable` | Boolean |  | true | A copy button in the row under the pointer or with the focus, and `Ctrl`/`Cmd` + `C` on a focused row. An object or array is copied as formatted JSON, a string without its quotes |
| `data` | Any |  | undefined | The value to show: an object, an array or any other JSON value. A string is shown as a string: parse JSON text first (`JSON.parse()`) |
| `expand-depth` | Number |  | 1 | Levels open at first: `0` none, `1` the root, `Infinity` all. Changing it resets what the user has opened and closed |
| `labels` | Object |  | {} | Texts, merged over the defaults: `tree` (the name for screen readers; an `aria-label` wins), `copy`, `copied`, `failed`, `circular`, `count(count, type)` and `more(next, remaining)` |
| `line-numbers` | Boolean |  | true | Numbers the lines as in the formatted JSON text: a closed row skips the lines it hides. The numbers aren't selected or copied |
| `max-height` | String |  | undefined | Scrolls when higher, e.g. `400px` |
| `page-size` | Number |  | 100 | Entries shown at once per object or array; a row below them shows the next ones |
| `query` | String |  | '' | Marks the keys and values containing it (upper and lower case are the same) and opens the way to them |
| `root-label` | String |  | undefined | Name shown before the root, e.g. `response` |
| `show-count` | Boolean |  | true | The number of items or keys of closed arrays and objects |
| `size` | String |  | sm | Font size |
| `sort-keys` | Boolean |  | false | Shows the keys of objects in alphabetical order |
| `wrap` | Boolean |  | true | Wraps long values; `false` scrolls sideways |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `copy` | Object | A value was copied: `{ name, value, type, path, pathText, text }` |
| `matches` | Number | The number of matches of `query` changed |
| `node-click` | Object | A row was clicked or activated with `Enter` or `Space`: `{ name, value, type, path, pathText, $event }`, e.g. `['users', 0, 'name']` and `users[0].name` |
| `toggle` | Object | A row was opened or closed: `{ name, value, type, path, pathText, open }` |

### Slots

| Slot | Description |
| --- | --- |
| `value` | A value that is no object or array, e.g. to show dates or links your way. Scope: `{ value, text, type, name, path }`, `name` being the key or index |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `collapseAll()` | undefined | Closes everything but the root |
| `expandAll()` | undefined | Opens every level |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-text-field v-model:value="query" label="Search" clearable :class="['mb-3']" />
    <bc-json-viewer :data="order" :query="query" :expand-depth="2" root-label="order" max-height="400px" @node-click="node => { path = node.pathText }">
      <!-- dates in the reader's own format, everything else as it is -->
      <template #value="{ value, text, name }">
        <span v-if="name === 'createdAt'">{{ new Date(value).toLocaleString() }}</span>
        <template v-else>{{ text }}</template>
      </template>
    </bc-json-viewer>
    <p :class="['text-sm']">Path: {{ path }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      query: '',
      path: '',
      order: {
        id: 1042,
        createdAt: '2026-12-30T09:41:07Z',
        customer: { name: 'Ada Lovelace', email: 'ada@example.com' },
        items: [
          { title: 'Keyboard', price: 89.9 },
          { title: 'Mouse', price: 39 }
        ],
        coupon: null,
        paid: true
      }
    }
  }
}
</script>
```
