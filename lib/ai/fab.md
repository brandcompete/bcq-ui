# Floating Action Button (FAB) (`bc-fab`)

Docs: https://bcq-ui.brandcompete.com/ui/fab/

The `fab` [component](https://bcq-ui.brandcompete.com/ui/), a floating action button, is the page's main action as a round button in a corner of the screen, such as "New message" or "Add". `extended` shows its label next to the icon. It can slide away while the page scrolls down (`hide-on-scroll`) or fold to the icon (`shrink-on-scroll`), and keeps clear of notches and home indicators. It works as a button, a link or a router link, and is always named for screen readers. For several actions, use the [speed dial](https://bcq-ui.brandcompete.com/ui/speed-dial/).

## `<bc-fab>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | String |  | 'primary' | One of the UI colors |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `elevation` | String |  | 'lg' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `extended` | Boolean |  | false | Shows `label` next to the icon |
| `hide-on-scroll` | Boolean |  | false | Slides out while scrolling down and comes back on scrolling up; it stays focusable, and focusing it brings it back |
| `href` | String |  | undefined | Renders a link to this URL |
| `icon` | String |  | 'plus' | The icon's name (the default slot can replace it) |
| `icon-provider` | String |  | 'mdi' | The icon font |
| `inert` | Boolean |  | false | Sets the component to inert |
| `label` | String |  | undefined | The action, e.g. `'New message'`: the text when `extended`, otherwise the button's name for screen readers and its tooltip |
| `labels` | Object |  | {} | Texts for screen readers, merged over `{ action: 'Main action' }`: `action` names the button when it has no `label` |
| `offset` | Array |  | [16, 16] | Distance in px from the side and from the top or bottom edge, `[x, y]`; the screen's safe area (notches, home indicator) is added |
| `position` | String |  | 'fixed' | `'fixed'` (in the viewport's corner), `'absolute'` (in the nearest positioned ancestor) or `'static'` (in the flow, like a button) |
| `roundness` | String |  | 'full' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `scroll-target` | String |  | undefined | Selector of the element whose scrolling `hide-on-scroll` and `shrink-on-scroll` follow; the window by default |
| `shrink-on-scroll` | Boolean |  | false | An `extended` FAB folds to the icon while scrolling down and opens again on scrolling up |
| `size` | String |  | 'md' | `sm` (40px), `md` (56px) or `lg` (72px) |
| `target` | String |  | undefined | The link's target, e.g. `'_blank'` |
| `to` | String\|Object |  | undefined | A vue-router location: renders a link and navigates with the router (modified clicks open a new tab as usual) |
| `type` | String |  | 'button' | The button's `type`, e.g. `'submit'` |
| `variant` | String |  | 'solid' | One of the UI color variants |
| `visible` | Boolean |  | true | `false` slides it out like `hide-on-scroll` and takes it out of the Tab order, e.g. a back to top button until the page is scrolled down; it stays mounted, so its scroll tracking goes on |
| `x-align` | String |  | 'right' | `'left'`, `'center'` or `'right'` |
| `y-align` | String |  | 'bottom' | `'top'` or `'bottom'` |
| `z-index` | Number |  | 900 | The `z-index` when fixed or absolute: below dialogs, popovers and the layout's floating sidebars |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `click` | MouseEvent | Emitted on clicking (not while disabled or inert) |

### Slots

| Slot | Description |
| --- | --- |
| `default` | Content instead of the icon |
| `label` | Content instead of the `label` text, when `extended` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `focus()` | undefined | Focuses the button |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <p v-for="line in 40" :key="line" :class="['mb-2']">Message {{ line }}: scroll down, the button folds to its icon; scroll up, it opens again.</p>
    <p :class="['mt-3']">Messages written: {{ count }}</p>
    <!-- fixed in the bottom right corner of the window -->
    <bc-fab icon="pencil" label="New message" extended shrink-on-scroll @click="count++" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      count: 0
    }
  }
}
</script>
```
