# Splitter (`bc-splitter`, `bc-splitter-pane`)

Docs: https://bcq-ui.brandcompete.com/ui/splitter/

The `splitter` [component](https://bcq-ui.brandcompete.com/ui/) shows panes side by side, or stacked with `horizontal`, with gutters between them that resize the panes by dragging or with the arrow keys. Each `<bc-splitter-pane>` can have an initial `size` and a `min` and `max` in percent; `collapsible` panes collapse and expand with a double click on the gutter. The sizes are a `v-model`, splitters can be nested, and the panes' content can be anything, from a navigation to a whole editor.

## `<bc-splitter>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:sizes` | Array |  | undefined | The panes' sizes in percent, one number per pane, adding up to 100. Without it, the panes' `size` props decide and the remaining space is shared equally; the v-model then gets the sizes in use once the panes are in |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), for the gutters' grip while hovered or dragged, their focus ring and the `lazy` guide line |
| `disabled` | Boolean |  | false | The gutters can't be dragged or moved with the keyboard; the methods still work |
| `gutter-size` | Number |  | 8 | Width (or height, with `horizontal`) of the gutters between the panes, in pixels. On touch screens the grab area is wider than the gutter |
| `height` | String |  | undefined | CSS height of the splitter, e.g. `'400px'`. Without it the splitter fills its parent's height (so a nested splitter fills its pane); its parent then needs a height |
| `horizontal` | Boolean |  | false | Stacks the panes vertically, with horizontal gutters between them |
| `inert` | Boolean |  | false | Makes the splitter and its panes inert |
| `keyboard-step` | Number |  | 5 | How many percent an arrow key moves a focused gutter |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults (so a partial object works, e.g. for translations): `{ separator: 'Resize {pane}', pane: 'pane {index}' }`, the gutters' names, `{pane}` being the `label` of the pane before the gutter (else `pane`) |
| `lazy` | Boolean |  | false | While dragging, only a line shows where the gutter will land; the panes are resized on release (for panes whose content is slow to re-render) |
| `push-other-panes` | Boolean |  | false | A pane at its minimum size pushes the panes further away instead of stopping the gutter |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:sizes` | Array | Emitted on updating the `v-model:sizes`: when the panes are in, after a drag, a key press, collapsing, expanding and `resetSizes()` |
| `resize-start` | Array | Emitted when a gutter starts being dragged, with the sizes before |
| `resize` | Array | Emitted while the sizes change (at most once per frame while dragging; not while dragging with `lazy`) |
| `resize-end` | Array | Emitted when a drag ends, with the new sizes |
| `pane-collapse` | Object | Emitted when a pane collapses, with `{ index }` |
| `pane-expand` | Object | Emitted when a collapsed pane expands, with `{ index }` |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The panes, `<bc-splitter-pane>` components, in any number |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `collapse(index)` | undefined | Collapses the pane at that index (zero-based), its space going to its neighbours |
| `expand(index)` | undefined | Expands a collapsed pane to the size it had before collapsing, taken from its neighbours |
| `resetSizes()` | undefined | Gives the panes their initial sizes again (their `size` props, the rest shared equally) |

## `<bc-splitter-pane>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `collapsible` | Boolean |  | false | A double click or Enter on a gutter next to the pane collapses it (the pane after the gutter first), and expands it again; `collapse()` and `expand()` work on any pane |
| `label` | String |  | undefined | The pane's name for screen readers, used in the name of the gutter after it |
| `max` | Number |  | undefined | Largest size in percent |
| `min` | Number |  | undefined | Smallest size in percent (a collapsed pane goes below it, to 0) |
| `size` | Number |  | undefined | Initial size in percent; panes without one share the remaining space |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The pane's content; it scrolls when it doesn't fit |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-splitter ref="splitter" v-model:sizes="sizes" height="400px" :class="['border-1', 'border-solid', 'border-round-md']" @pane-collapse="onCollapse" @pane-expand="onExpand">
      <bc-splitter-pane label="Navigation" :size="25" :min="10" collapsible :class="['p-3']">
        <bc-lorem-ipsum :repeats="2" font-size="sm" :items-margin="['mb-2']" />
      </bc-splitter-pane>
      <bc-splitter-pane label="Content" :min="30">
        <bc-splitter horizontal>
          <bc-splitter-pane label="Editor" :size="60" :class="['p-3']">
            <bc-lorem-ipsum :repeats="3" font-size="sm" :items-margin="['mb-2']" />
          </bc-splitter-pane>
          <bc-splitter-pane label="Output" collapsible :class="['p-3']">
            <bc-lorem-ipsum :repeats="2" font-size="sm" :items-margin="['mb-2']" />
          </bc-splitter-pane>
        </bc-splitter>
      </bc-splitter-pane>
    </bc-splitter>
    <bc-container :class="['mt-3', 'text-sm']">
      sizes: {{ sizes.map(size => Math.round(size)).join('% / ') }}%
      <bc-btn size="sm" :class="['ml-2']" @click="$refs.splitter.resetSizes()">Reset</bc-btn>
    </bc-container>
    <bc-container :class="['mt-1', 'text-sm', 'opacity-70']">{{ message }}</bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      sizes: [],
      message: 'Drag the gutters, or focus one with Tab and use the arrow keys. Double-click a gutter next to a collapsible pane.'
    }
  },
  methods: {
    onCollapse ({ index }) {
      this.message = `Pane ${index} collapsed`
    },
    onExpand ({ index }) {
      this.message = `Pane ${index} expanded`
    }
  }
}
</script>
```
