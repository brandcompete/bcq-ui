# Speed Dial (`bc-speed-dial`)

Docs: https://bcq-ui.brandcompete.com/ui/speed-dial/

`Speed Dial` is a compact [UI component](https://bcq-ui.brandcompete.com/ui/) that reveals a set of related actions when triggered, typically by a floating button. It helps keep interfaces clean by hiding secondary options until they are needed, while still making them quickly accessible. Actions are usually displayed with smooth transitions. It is especially useful for grouping frequent or context-specific tasks in a minimal space.

## `<bc-speed-dial>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `elevation` | String |  | 'md' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `icon` | String |  | 'plus' | Item [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `items` | Array |  | [] | Items array (check the example above) |
| `items-padding` | Array |  | ['p-1'] | An array of CSS padding classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `label` | String |  | undefined | Optional trigger icon hint |
| `labels` | Object |  | {} | Texts for screen readers and tooltips, merged over the defaults (so a partial object works, e.g. for translations): `{ toggle: 'Actions' }`, the name of the trigger button when there is no `label` |
| `position` | String |  | 'static' | One of `'static'`, `'relative'`, `'absolute'`, `'fixed'` or `'sticky'` |
| `rotate-icon-on-expand` | Boolean |  | true | Rotate the trigger icon to 45 degrees when actions are expanded |
| `roundness` | String |  | 'full' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `variant` | String |  | 'solid' | Color variant, check [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `vertical` | Boolean |  | false | Render the actions list vertically |
| `x-align` | String |  | 'left' | Horizontal alignment, one of `'left'`, `'center'` or `'right'` |
| `y-align` | String |  | 'top' | Vertical alignment, one of `'top'`, `'middle'` or `'bottom'` |
| `z-index` | Number |  | 1000 | Component CSS `z-index` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `item-click` | Object | Еmitted on item click, returns an `item` object |
| `bc-speed-dial:hide` | String | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), emitted and listened to: a speed dial toggling emits its id, and the others close |
| `default` | Default | Default JavaScript events |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="6" :class="['p-1']">
        <bc-speed-dial :items="items" label="Share" @item-click="onItemClick" />
      </bc-grid-col>
      <bc-grid-col :span="6" :class="['p-1']">
        <bc-speed-dial :items="items" icon="share-variant" label="Share" color="discovery" variant="soft" vertical @item-click="onItemClick" />
      </bc-grid-col>
    </bc-grid>
    <p :class="['my-4', 'opacity-70']">Last action: {{ action || '-' }}</p>
    <!-- position absolute: aligned inside the nearest positioned parent -->
    <bc-card :class="['relative']" :style="{ height: '220px' }">
      <bc-card-text>Document preview</bc-card-text>
      <bc-speed-dial :items="items" position="absolute" x-align="right" y-align="bottom" color="success" vertical :z-index="10" @item-click="onItemClick" />
    </bc-card>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      action: null,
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
