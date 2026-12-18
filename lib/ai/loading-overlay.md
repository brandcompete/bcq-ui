# Loading Overlay (`bc-loading-overlay`)

Docs: https://bcq-ui.brandcompete.com/ui/loading-overlay/

A loading indicator over the whole app, or with `contained` over one card, table or form while that part loads: placed inside the element (or teleported into a `target`), it covers it, makes the content behind it inert for the keyboard and screen readers, and announces "Loading" or its `message`. A `delay` keeps quick loads from flashing, `blur` softens the content behind. For smaller waiting states, see also the [progressbar](https://bcq-ui.brandcompete.com/ui/progressbar/), [circular progress](https://bcq-ui.brandcompete.com/ui/circular-progress/) and [skeleton loader](https://bcq-ui.brandcompete.com/ui/skeleton-loader/).

## `<bc-loading-overlay>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `blur` | Number |  | 0 | Backdrop blur of the content behind the overlay, in px |
| `contained` | Boolean |  | false | Covers its parent element instead of the whole app: place the overlay inside the card, table or form it covers. A parent with `position: static` gets `position: relative` while the overlay is shown |
| `delay` | Number |  | 0 | Milliseconds before the overlay shows, so loads that finish sooner never flash it. Hiding is immediate |
| `event-bus` | Boolean |  | false | Listen to the `bc-loading-overlay:show`/`hide` events, which [$bcq.loading()](https://bcq-ui.brandcompete.com/api/messages-and-dialogs/) sends: give it to the one overlay over the whole app |
| `icon` | String |  | 'loading' | Spinner [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults (so a partial object works, e.g. for translations): `{ loading: 'Loading' }`, announced while it is visible and there is no `message` |
| `message` | String |  | undefined | A text under the icon, e.g. `'Loading reports...'`, also announced to screen readers |
| `message-size` | String |  | 'sm' | Font size of the `message`. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `size` | String |  | '3xl' | Icon font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `target` | String \| Object |  | undefined | Covers this element instead (a CSS selector or the element): the overlay is teleported into it, for markup the overlay can't be placed in. Implies `contained` |
| `visible` | Boolean |  | false | Component visibility. While a contained overlay is shown, the other content of the covered element is `inert` and `aria-busy` |
| `z-index` | Number |  | undefined | Component CSS `z-index`. Defaults to 1100 over the whole app, 10 over one element |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `shown` | - | Emitted when the overlay shows (after `delay`) |
| `hidden` | - | Emitted when a shown overlay hides; not when `visible` went back to `false` within the `delay` |
| `default` | Default | Default JavaScript events |
| `bc-loading-overlay:show` | Object | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), listened to with `event-bus`: shows the overlay, with `{ message }` instead of the `message` prop; counted, so every show needs its hide |
| `bc-loading-overlay:hide` | undefined | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), listened to with `event-bus`: hides the overlay after the last show |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The content instead of the spinning icon, e.g. a [circular progress](https://bcq-ui.brandcompete.com/ui/circular-progress/) with the percentage loaded |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-btn icon-left="cloud-download" :loading="visible" @click="load">Load reports (2 seconds)</bc-btn>
      <bc-btn icon-left="sync" variant="outline" color="discovery" :loading="visible" @click="load('sync')">Sync with a custom icon</bc-btn>
    </bc-container>
    <p :class="['mt-2', 'opacity-70']">Loaded {{ count }} time(s)</p>
    <!-- over the whole app: usually placed once in App.vue, as a child of <bc-app> -->
    <bc-loading-overlay :visible="visible" :icon="icon" size="4xl" />
    <!-- over one card: contained, with a message, shown only if loading takes longer than 300 ms -->
    <bc-card roundness="md" :class="['mt-4']">
      <bc-card-title>Orders</bc-card-title>
      <bc-card-text>
        <p v-for="order in orders" :key="order">{{ order }}</p>
        <bc-btn size="sm" elevation="none" icon-left="reload" :loading="cardLoading" @click="reloadCard">Reload</bc-btn>
      </bc-card-text>
      <bc-loading-overlay contained size="2xl" message="Loading orders..." :delay="300" :blur="2" :visible="cardLoading" />
    </bc-card>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      visible: false,
      icon: 'loading',
      count: 0,
      cardLoading: false,
      orders: ['#1001 Strings', '#1002 Picks', '#1003 Capo']
    }
  },
  methods: {
    load (icon) {
      this.icon = icon === 'sync' ? 'sync' : 'loading'
      this.visible = true
      setTimeout(() => {
        this.visible = false
        this.count++
      }, 2000)
    },
    reloadCard () {
      this.cardLoading = true
      setTimeout(() => {
        this.cardLoading = false
      }, 2000)
    }
  }
}
</script>
```
