# Bottom Sheet (`bc-bottom-sheet`)

Docs: https://bcq-ui.brandcompete.com/ui/bottom-sheet/

The `bottom-sheet` [component](https://bcq-ui.brandcompete.com/ui/) slides a panel up from the bottom of the screen, for actions, sharing, filters or details on mobile layouts. Drag its handle or header down, or fling it, to close it; `snap-points` give it fixed heights to drag between. It is modal by default, with a backdrop, a scroll lock and the focus kept inside; non-modal sheets leave the page usable. Escape and the backdrop close it unless it is `persistent`, and the `header` and `footer` slots hold a custom title and actions.

## `<bc-bottom-sheet>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:visible` | Boolean |  | false | Shows or hides the sheet |
| `v-model:snap` | Number |  | 0 | Index of the current snap point in `snap-points` |
| `backdrop-blur` | Boolean |  | false | Blurs the page behind a modal sheet |
| `content-padding` | Array |  | ['px-4', 'pb-4'] | Check the [padding](https://bcq-ui.brandcompete.com/content/utility-css-classes/) utility CSS classes |
| `dismiss-button` | Boolean |  | false | Shows a close button in the header |
| `dismiss-icon` | String |  | 'close' | Close button [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `elevation` | String |  | '3xl' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `footer-padding` | Array |  | ['px-4', 'py-3'] | Padding of the `footer` slot. Check the [padding](https://bcq-ui.brandcompete.com/content/utility-css-classes/) utility CSS classes |
| `handle` | Boolean |  | true | Shows the drag handle at the top. With several snap points it is also a button: a click moves to the next snap point, the arrow keys up and down |
| `icon-provider` | String |  | 'mdi' | Close button [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider` |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults: `{ dialog: 'Bottom sheet', dismiss: 'Close', handle: 'Resize' }`; `dialog` is used when there is no `title` |
| `max-height` | String |  | '90vh' | Maximum height; taller content scrolls inside the sheet |
| `max-width` | String |  | '640px' | Maximum width; narrower viewports get a full-width sheet |
| `modal` | Boolean |  | true | Shows a backdrop, stops the page from scrolling and keeps the focus in the sheet. Without it the page stays usable and the sheet doesn't take the focus |
| `persistent` | Boolean |  | false | The backdrop, Escape and swiping down don't close the sheet; close it with `v-model:visible` or a button |
| `roundness` | String |  | 'xl' | Roundness of the top corners. One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `snap-points` | Array |  | [] | Heights the sheet can be dragged between, e.g. `['40%', '90%']`: percentages and `vh` of the viewport height, pixels as numbers or `'px'`. Without them the sheet is as tall as its content |
| `swipe-to-close` | Boolean |  | true | Dragging the handle or the header down, or flinging it, closes the sheet |
| `teleport-to` | String\|Boolean |  | '.bc-app' | Where the sheet is rendered (a CSS selector); `false` renders it in place |
| `title` | String |  | undefined | Title in the header, also the dialog's accessible name |
| `title-font-size` | String |  | 'lg' | Check the [typography](https://bcq-ui.brandcompete.com/content/typography/) CSS classes |
| `title-font-weight` | String |  | 'semibold' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `z-index` | Number |  | 1000 | CSS `z-index` of the sheet and backdrop (popovers, e.g. dropdown lists, are 1100, so they open above the sheet) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:visible` | Boolean | Emitted on updating the `v-model:visible` |
| `update:snap` | Number | Emitted on updating the `v-model:snap` |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The sheet's content, scrolling when it is taller than the sheet |
| `header` | Replaces the title; dragging it moves the sheet too |
| `footer` | Content fixed at the bottom, e.g. actions |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `open()` | - | Opens the sheet. Call the methods through a [template ref](https://vuejs.org/guide/essentials/template-refs.html) |
| `close()` | - | Closes the sheet |
| `toggle()` | - | Opens or closes the sheet |
| `snapTo(index)` | - | Moves the sheet to a snap point |
| `focus()` | - | Focuses the first focusable element in the sheet, else the sheet itself |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container display="flex" :class="['flex-wrap', 'gap-2', 'mb-4']">
      <bc-btn icon-left="share-variant" @click="shareVisible = true">Share</bc-btn>
      <bc-btn icon-left="map-marker" variant="outline" @click="detailsVisible = true">Store details</bc-btn>
    </bc-container>
    <p :class="['opacity-70']">Last action: {{ action || '-' }}</p>
    <!-- as tall as its content; drag the handle down, press Escape or click the backdrop to close it -->
    <bc-bottom-sheet v-model:visible="shareVisible" title="Share this product">
      <bc-container display="flex" :class="['flex-wrap', 'gap-2']">
        <bc-btn v-for="target in targets" :key="target.label" :icon-left="target.icon" variant="ghost" @click="share(target.label)">{{ target.label }}</bc-btn>
      </bc-container>
    </bc-bottom-sheet>
    <!-- snap points: drag between 40% and 90% of the screen height, or click the handle -->
    <bc-bottom-sheet v-model:visible="detailsVisible" v-model:snap="snap" :snap-points="['40%', '90%']" :dismiss-button="true" title="Downtown store">
      <p :class="['mb-2']">Open today 9:00 - 20:00 · {{ snap === 0 ? 'drag up for more' : 'fully open' }}</p>
      <p v-for="index in 12" :key="index" :class="['mb-2', 'opacity-70']">Opening hours, directions and reviews, line {{ index }}.</p>
      <template v-slot:footer>
        <bc-container display="flex" :class="['justify-content-end', 'gap-2']">
          <bc-btn variant="ghost" @click="detailsVisible = false">Close</bc-btn>
          <bc-btn icon-left="directions" @click="share('Directions'); detailsVisible = false">Directions</bc-btn>
        </bc-container>
      </template>
    </bc-bottom-sheet>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      shareVisible: false,
      detailsVisible: false,
      snap: 0,
      action: null,
      targets: [
        { label: 'Email', icon: 'email-outline' },
        { label: 'Message', icon: 'message-outline' },
        { label: 'Copy link', icon: 'link-variant' }
      ]
    }
  },
  methods: {
    share (target) {
      this.action = target
      this.shareVisible = false
    }
  }
}
</script>
```
