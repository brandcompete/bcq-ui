# Popover (`bc-popover`)

Docs: https://bcq-ui.brandcompete.com/ui/popover/

The `popover` component is a floating panel anchored to another element, for real content: text, forms, lists or pickers. It sits between the [tooltip](https://bcq-ui.brandcompete.com/ui/tooltip/) and the [dialog box](https://bcq-ui.brandcompete.com/ui/dialog-box/): the page stays usable around it. It opens on click, hover or focus of its `activator` slot (or only via `v-model:visible`), flips to the other side when there's no room, follows its anchor on scroll, and closes on a click outside or with Escape.

## `<bc-popover>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:visible` | Boolean |  | false | Whether the popover is open. Optional: without it the popover opens and closes on its own, with it the parent can open and close it too, e.g. with `trigger="manual"` |
| `anchor` | Any |  | undefined | The element the panel is positioned next to: an element, a component [template ref](https://vuejs.org/guide/essentials/template-refs.html) or a CSS selector, e.g. `'#cart-btn'`. Without it, the `activator` slot is the anchor. Without an `activator` slot, the `trigger` events are listened on the anchor |
| `border-width` | Number |  | 1 | Panel border width in `px`. The panel also gets `--bc-popover-anchor-x` and `--bc-popover-anchor-y`: the anchor's center relative to its top left corner, e.g. to draw an arrow that points at the anchor wherever the panel was moved to stay in the viewport |
| `close-delay` | Number |  | 150 | Milliseconds before a `trigger="hover"` popover closes after the pointer left the activator or the panel; long enough to move the pointer from one to the other |
| `close-on-click-outside` | Boolean |  | true | Closes the popover on a click outside the panel and the activator. Clicks inside a popover opened from this one's panel don't count as outside. A button outside the popover that opens and closes it itself (e.g. with `trigger="manual"`) needs `@pointerdown.stop`, otherwise its press closes the popover and its click opens it again |
| `close-on-escape` | Boolean |  | true | Closes the popover with the Escape key; with nested popovers, the innermost one first. If the focus was inside the panel, it returns to the activator |
| `dialog-below` | Number |  | 0 | A viewport width in pixels below which the panel opens as a centered dialog, 90% of the screen wide and at most 90% high, over a backdrop that locks the page's scrolling and closes it when pressed. `0` never. `<bc-dropdown>` and `<bc-color-picker>` use `576` |
| `disabled` | Boolean |  | false | The popover doesn't open; it closes if it is open |
| `elevation` | String |  | 'xl' | Shadow of the panel, one of the [elevation](https://bcq-ui.brandcompete.com/content/elevation/) CSS classes |
| `flip` | Boolean |  | true | Moves the panel to the opposite side of the anchor when it doesn't fit in the viewport on the side set by `placement` and there is more room on the other side. Along the anchor, the panel is always kept inside the viewport |
| `match-anchor-width` | Boolean |  | false | Makes the panel at least as wide as the anchor when it opens above or below it |
| `max-height` | String |  | undefined | Maximum height of the panel, any CSS length; longer content scrolls |
| `max-width` | String |  | undefined | Maximum width of the panel, any CSS length |
| `offset` | Number |  | 8 | Distance between the anchor and the panel, in pixels |
| `open-delay` | Number |  | 0 | Milliseconds before a `trigger="hover"` popover opens, so it doesn't open when the pointer only passes over the activator |
| `placement` | String |  | 'bottom-start' | Where the panel goes: the side of the anchor (`'top'`, `'right'`, `'bottom'`, `'left'`), centered on it, or with `-start`/`-end` aligned with the anchor's start or end edge, e.g. `'bottom-start'` (below, left edges aligned) or `'right-end'` (on the right, bottom edges aligned) |
| `roundness` | String |  | 'lg' | Corner roundness of the panel, one of the `border-radius` CSS classes in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `teleport-to` | String\|Boolean |  | '.bc-app' | CSS selector of the element the panel is moved into (with Vue's [Teleport](https://vuejs.org/guide/built-ins/teleport.html)), so parents with `overflow: hidden` don't clip it. The default keeps it inside [bc-app](https://bcq-ui.brandcompete.com/content/app/), which the dark theme needs. `false` renders it in place |
| `trigger` | String |  | 'click' | What opens the popover: `'click'` (a click on the activator toggles it), `'hover'` (pointer over the activator or the panel, or the keyboard focus on the activator), `'focus'` (the focus in the activator or the panel, e.g. a text field) or `'manual'` (only `v-model:visible` and the methods) |
| `width` | String |  | undefined | Width of the panel, any CSS length; by default it fits its content |
| `z-index` | Number |  | 1100 | `z-index` of the panel; the default is above [dialog boxes](https://bcq-ui.brandcompete.com/ui/dialog-box/), so popovers work inside them |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:visible` | Boolean | Emitted on updating the `v-model:visible` |

### Slots

| Slot | Description |
| --- | --- |
| `activator` | The element that opens the popover, e.g. a button, with `{ visible, open, close, toggle, attrs }`. With `trigger="click"`, `'hover'` or `'focus'` the popover listens to it on its own, so don't call `toggle` from it as well. Bind `attrs` (`aria-haspopup`, `aria-expanded`, `aria-controls`) to the button for screen readers: `v-bind="attrs"` |
| `default` | The content of the panel, with `{ close }`, e.g. for a Cancel button. The panel has no padding of its own: add it with a class on `bc-popover`, e.g. `:class="['p-2']"`; classes and other attributes go to the panel |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `open()` | - | Opens the popover. Call the methods through a [template ref](https://vuejs.org/guide/essentials/template-refs.html), e.g. `this.$refs.popover.open()` |
| `close()` | - | Closes the popover and the popovers opened from it |
| `toggle()` | - | Opens the popover if it is closed, closes it if it is open |
| `updatePosition()` | - | Positions the panel again. Rarely needed: the panel follows scrolling, resizing and size changes of itself and the anchor; call it when the anchor moves for another reason, e.g. an animation |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-4']">
      <!-- a form: close() from the default slot closes it after saving -->
      <bc-popover v-model:visible="visible" placement="bottom-start" width="300px" :class="['p-2']">
        <template v-slot:activator="{ attrs }">
          <bc-btn v-bind="attrs" icon-left="pencil">{{ name }}</bc-btn>
        </template>
        <template v-slot="{ close }">
          <bc-text-field v-model:value="draft" label="Display name" :class="['mb-2']" />
          <bc-btn size="sm" :class="['mr-1']" @click="save(close)">Save</bc-btn>
          <bc-btn size="sm" variant="soft" @click="close">Cancel</bc-btn>
        </template>
      </bc-popover>
      <!-- hover: stays open while the pointer moves into the panel -->
      <bc-popover trigger="hover" placement="top" :open-delay="200" width="260px" :class="['p-2']">
        <template v-slot:activator>
          <bc-avatar icon="account" size="48px" tabindex="0" :class="['cursor-pointer']" />
        </template>
        <bc-container :class="['font-bold']">Marie Curie</bc-container>
        <bc-container :class="['mb-1', 'opacity-50']">Physicist and chemist</bc-container>
        <bc-container>The first person to win two Nobel Prizes.</bc-container>
      </bc-popover>
      <!-- manual: opened by another button, next to an anchor element -->
      <bc-chip id="shipping-chip" :dismissible="false">Shipping</bc-chip>
      <bc-btn size="sm" variant="outline" @pointerdown.stop @click="infoVisible = !infoVisible">Shipping details</bc-btn>
      <bc-popover v-model:visible="infoVisible" anchor="#shipping-chip" trigger="manual" placement="right" max-width="240px" :class="['p-2']">
        Free delivery within 2-3 business days for orders over $50.
      </bc-popover>
    </bc-container>
    <p :class="['mt-4', 'opacity-70']">Form popover open: {{ visible }}, saved name: {{ name }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      visible: false,
      infoVisible: false,
      name: 'Henri Becquerel',
      draft: 'Henri Becquerel'
    }
  },
  methods: {
    save (close) {
      this.name = this.draft || this.name
      close()
    }
  }
}
</script>
```
