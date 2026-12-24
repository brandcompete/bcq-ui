# Speed Dial (`bc-speed-dial`)

Docs: https://bcq-ui.brandcompete.com/ui/speed-dial/

`Speed Dial` is a compact [UI component](https://bcq-ui.brandcompete.com/ui/) that reveals a set of related actions when triggered, typically by a floating button. It helps keep interfaces clean by hiding secondary options until they are needed, while still making them quickly accessible. The actions open up, down, left or right, or fan out in a circle, with optional visible labels, a backdrop and opening on hover, and work with the keyboard. It is especially useful for grouping frequent or context-specific tasks in a minimal space.

## `<bc-speed-dial>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `backdrop` | Boolean |  | false | Dims the page behind the open actions; a click on it closes them. Its color is `--bc-speed-dial-backdrop` in `variables.css` |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `direction` | String |  | undefined | Where the actions open: `'up'`, `'down'`, `'left'` or `'right'`. Without it: `vertical` opens down (up when positioned at the bottom), otherwise away from the `x-align` side |
| `elevation` | String |  | 'md' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `expanded` | Boolean |  | false | Whether the actions are open, for `v-model:expanded` |
| `icon` | String |  | 'plus' | Item [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `items` | Array |  | [] | Items array (check the example above) |
| `items-padding` | Array |  | ['p-1'] | An array of CSS padding classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `label` | String |  | undefined | Optional trigger icon hint |
| `labels` | Object |  | {} | Texts for screen readers and tooltips, merged over the defaults (so a partial object works, e.g. for translations): `{ toggle: 'Actions' }`, the name of the trigger button when there is no `label` |
| `open-on-hover` | Boolean |  | false | Opens when the pointer is over the trigger and closes shortly after it leaves; a click or tap on the trigger then only opens |
| `position` | String |  | 'static' | One of `'static'`, `'relative'`, `'absolute'`, `'fixed'` or `'sticky'`. Static and relative dials stay in the flow, aligned with `x-align`; the others sit at their `x-align` and `y-align` edges |
| `radial` | Boolean |  | false | Fans the actions out around the trigger: a quarter circle from a corner (positioned with `x-align` and `y-align`), a half circle otherwise, centered on `direction` when it is set |
| `radius` | Number |  | undefined | The `radial` distance from the trigger in pixels; without it, far enough for the actions not to overlap |
| `rotate-icon-on-expand` | Boolean |  | true | Rotate the trigger icon to 45 degrees when actions are expanded |
| `rotate-labels` | Boolean |  | false | With `radial` and `show-labels`: turns each label along its action's angle, reading outward from the trigger (none upside down), all as wide as the longest. It looks good but is harder to read; screen readers use the actions' names either way |
| `roundness` | String |  | 'full' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `show-labels` | Boolean |  | false | Shows each action's `label` beside its button, away from the dial's edge (above or below it for `'left'` and `'right'`); with `radial` outside each action, along its angle |
| `size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `variant` | String |  | 'solid' | Color variant, check [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `vertical` | Boolean |  | false | Opens the actions vertically when there is no `direction` |
| `x-align` | String |  | 'left' | Horizontal alignment, one of `'left'`, `'center'` or `'right'` |
| `y-align` | String |  | 'top' | Vertical alignment for `absolute`, `fixed` and `sticky` dials, one of `'top'`, `'middle'` or `'bottom'` |
| `z-index` | Number |  | 1000 | Component CSS `z-index`; the backdrop is one below it |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `item-click` | Object | Emitted on item click, returns an `item` object |
| `update:expanded` | Boolean | Emitted when the actions open or close, for `v-model:expanded` |
| `bc-speed-dial:hide` | String | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), emitted and listened to: a speed dial opening emits its id, and the others close |
| `default` | Default | Default JavaScript events |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `show()` | - | Opens the actions |
| `hide()` | - | Closes the actions |
| `toggle()` | - | Opens or closes the actions |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="6" :class="['p-1']">
        <bc-speed-dial :items="items" label="Share" show-labels vertical @item-click="onItemClick" />
      </bc-grid-col>
      <bc-grid-col :span="6" :class="['p-1']">
        <bc-speed-dial :items="items" icon="share-variant" label="Share" color="discovery" variant="soft" open-on-hover @item-click="onItemClick" />
      </bc-grid-col>
    </bc-grid>
    <p :class="['my-4', 'opacity-70']">Last action: {{ action || '-' }}, {{ expanded ? 'open' : 'closed' }}</p>
    <!-- position absolute: aligned inside the nearest positioned parent; radial fans the actions out from the corner -->
    <bc-card :class="['relative']" :style="{ height: '240px' }">
      <bc-card-text>Document preview</bc-card-text>
      <bc-speed-dial v-model:expanded="expanded" :items="items" position="absolute" x-align="right" y-align="bottom" color="success" radial :z-index="10" @item-click="onItemClick" />
    </bc-card>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      action: null,
      expanded: false,
      items: [
        { action: 'email', label: 'Email', icon: 'email', color: 'info', variant: 'solid' },
        { action: 'link', label: 'Copy link', icon: 'link-variant', color: 'secondary', variant: 'solid' },
        { action: 'print', label: 'Print', icon: 'printer', color: 'caution', variant: 'solid' },
        { action: 'download', label: 'Download', icon: 'download', color: 'success', variant: 'solid' }
      ]
    }
  },
  methods: {
    onItemClick (item) {
      this.action = item.label || item.action
    }
  }
}
</script>
```
