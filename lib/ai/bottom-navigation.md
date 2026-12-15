# Bottom Navigation (`bc-bottom-navigation`)

Docs: https://bcq-ui.brandcompete.com/ui/bottom-navigation/

The `bottom-navigation` [component](https://bcq-ui.brandcompete.com/ui/) is the bar of three to five main destinations at the bottom of mobile apps. Each item has an icon, a label, an optional filled icon while active and a badge (a number or a dot); labels can show always, only for the active item or never. Items are buttons switching a `v-model:value`, vue-router links or plain links, and without a value the item matching the current route is active. The bar can be `fixed` to the viewport and hide while scrolling down.

## `<bc-bottom-navigation>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | String\|Number |  | undefined | The `value` of the active item. Without it (or with a value no item has), the item whose `to` matches the current route is active, when vue-router is installed |
| `badge-color` | String |  | 'danger' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), for the items' badges |
| `border` | Boolean |  | true | Shows a thin line at the top of the bar |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), for the active item's indicator |
| `elevation` | String |  | 'none' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `fixed` | Boolean |  | false | Fixes the bar to the bottom of the viewport (with room for the phone's home indicator); give the page a bottom padding of the bar's `height`, so its end isn't covered. Otherwise it is in the page flow, e.g. at the bottom of a flex column |
| `height` | String |  | '64px' | Height of the bar |
| `hide-on-scroll` | Boolean |  | false | Hides the bar while scrolling down and shows it again when scrolling up or when it gets the focus |
| `icon-provider` | String |  | 'mdi' | Items' [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider` |
| `icon-size` | String |  | 'xl' | Icon size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `items` | Array |  | [] | The destinations, ideally three to five: `{ value, label, icon, activeIcon, badge, disabled, to, href, target }`. `activeIcon` replaces the icon while active (e.g. a filled icon), `badge` is a number or text, or `true` for a dot. `to` is a vue-router location (a plain link without the router), `href` a plain link; other items are buttons |
| `label-visibility` | String |  | 'always' | Item labels: `'always'`, `'selected'` (only the active item's) or `'never'`. Hidden labels become the items' accessible names and tooltips |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults: `{ navigation: 'Main navigation' }` (the `nav` element's `aria-label`) |
| `max-item-width` | String |  | '168px' | Maximum width of an item; on wide screens the items stay centered |
| `roundness` | String |  | 'none' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `scroll-target` | String |  | undefined | CSS selector of the element whose scrolling `hide-on-scroll` follows; the window without it |
| `use-router` | Boolean |  | true | Items with `to` navigate with vue-router, when it is installed |
| `variant` | String |  | 'soft' | One of the [UI color variants](https://bcq-ui.brandcompete.com/content/colors/), for the active item's indicator |
| `z-index` | Number |  | 900 | CSS `z-index` of a `fixed` bar (below sheets and dialogs, 1000) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | String\|Number | Emitted on updating the `v-model:value` |
| `select` | Object | Emitted on every item click, also on the active item (e.g. to scroll its page to the top): `{ item, index, $event }` |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4', 'flex', 'justify-content-center']">
    <!-- an app layout: the content scrolls, the bar stays at the bottom (use :fixed="true" for a real page) -->
    <bc-card elevation="lg" roundness="xl" :class="['flex', 'flex-column', 'overflow-hidden']" :style="{ width: '360px', maxWidth: '100%', height: '560px' }">
      <bc-container :class="['p-3', 'text-lg', 'font-semibold']">{{ current.label }}</bc-container>
      <bc-divider />
      <bc-container id="example-content" :class="['flex-grow-1', 'overflow-auto', 'p-3']">
        <p v-for="index in 15" :key="index" :class="['mb-3', 'opacity-70']">{{ current.label }}, row {{ index }}: scroll down to hide the bar, up to show it.</p>
      </bc-container>
      <bc-bottom-navigation
        v-model:value="tab"
        :items="items"
        :hide-on-scroll="true"
        scroll-target="#example-content"
        @select="onSelect" />
    </bc-card>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      tab: 'home',
      items: [
        { value: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
        { value: 'search', label: 'Search', icon: 'magnify' },
        { value: 'inbox', label: 'Inbox', icon: 'email-outline', activeIcon: 'email', badge: 3 },
        { value: 'profile', label: 'Profile', icon: 'account-outline', activeIcon: 'account', badge: true }
      ]
    }
  },
  computed: {
    current () {
      return this.items.find(item => item.value === this.tab)
    }
  },
  methods: {
    // a click on the active item scrolls its page back to the top
    onSelect ({ item }) {
      if (item.value === this.tab) {
        document.querySelector('#example-content').scrollTo({ top: 0, behavior: 'smooth' })
      }
    }
  }
}
</script>
```
