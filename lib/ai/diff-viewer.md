# Diff Viewer (`bc-diff-viewer`)

Docs: https://bcq-ui.brandcompete.com/ui/diff-viewer/

Shows what changed between two texts or two objects, for audit logs, version histories and reviews before saving. The versions stand side by side or in one column (`mode`), and in narrow places always in one. Changed words are marked inside their lines, and long unchanged stretches are folded behind a button. Objects are compared as formatted JSON. For a single value, see the [JSON viewer](https://bcq-ui.brandcompete.com/ui/json-viewer/). The comparison runs in the browser, without other packages.

## `<bc-diff-viewer>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `added-color` | String |  | success | Color of the added lines, e.g. `info` with a `removed-color` of `caution`, which are easier to tell apart than green and red |
| `after` | String \| Number \| Boolean \| Array \| Object |  | '' | The new version. Anything but a string is compared as formatted JSON |
| `after-label` | String |  | undefined | Name of the new version in the header |
| `before` | String \| Number \| Boolean \| Array \| Object |  | '' | The old version, like `after` |
| `before-label` | String |  | undefined | Name of the old version in the header |
| `context` | Number |  | 3 | Unchanged lines shown before and after a change; longer stretches are folded behind a button. `Infinity` shows every line |
| `ignore-whitespace` | Boolean |  | false | Lines differing only in spaces and tabs are not a change |
| `labels` | Object |  | {} | Texts, merged over the defaults: `region`, `before`, `after`, `lineBefore`, `lineAfter`, `content`, `added`, `removed`, `empty`, `stats(added, removed)` and `unchanged(count)` |
| `line-numbers` | Boolean |  | true | Shows the line numbers of both versions |
| `max-height` | String |  | undefined | Scrolls when higher, e.g. `400px` |
| `mode` | String |  | split | `split`: the versions side by side; `unified`: below each other in one column |
| `removed-color` | String |  | danger | Color of the removed lines |
| `roundness` | String |  | md | Roundness of the border |
| `show-stats` | Boolean |  | true | The numbers of added and removed lines in the header |
| `size` | String |  | sm | Font size |
| `sort-keys` | Boolean |  | false | Objects only: a different order of the keys is not a change |
| `unify-below` | Number |  | 600 | When the component is narrower than this (in pixels), `split` is shown as `unified`; `0` never |
| `word-diff` | Boolean |  | true | Marks the changed words inside a changed line |
| `wrap` | Boolean |  | true | Wraps long lines; `false` scrolls sideways |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `unfold` | Number | Folded lines were shown: the length of the unchanged stretch |

### Slots

| Slot | Description |
| --- | --- |
| `empty` | Shown when there are no differences |
| `header` | Content of the header. Scope: `{ added, removed }`, the numbers of lines |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `collapseAll()` | undefined | Folds the unchanged lines again |
| `expandAll()` | undefined | Shows every unchanged line |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-diff-viewer :before="before" :after="after" before-label="Draft" after-label="Final" :class="['mb-4']" />
    <!-- objects are compared as formatted JSON -->
    <bc-diff-viewer :before="oldUser" :after="newUser" mode="unified" :context="1" sort-keys />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      before: 'Dear customer,\n\nyour order has been shipped.\nIt arrives on Monday.\n\nKind regards',
      after: 'Dear Ada,\n\nyour order has been shipped.\nIt arrives on Tuesday.\nTrack it with the link below.\n\nKind regards',
      oldUser: { name: 'Grace', role: 'editor', active: true },
      newUser: { active: true, name: 'Grace', role: 'admin' }
    }
  }
}
</script>
```
