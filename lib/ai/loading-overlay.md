# Loading Overlay (`bc-loading-overlay`)

Docs: https://bcq-ui.brandcompete.com/ui/loading-overlay/

Fully customizable page loading indicator. For contextual changes or waiting state, you might consider also using our [progressbar](https://bcq-ui.brandcompete.com/ui/progressbar/) or [skeleton-loader](https://bcq-ui.brandcompete.com/ui/skeleton-loader/) components.

## `<bc-loading-overlay>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `icon` | String |  | 'loading' | Spinner [icon](https://bcq-ui.brandcompete.com/ui/icon/) |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults (so a partial object works, e.g. for translations): `{ loading: 'Loading' }`, announced while it is visible |
| `size` | String |  | '3xl' | Icon font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `visible` | Boolean |  | false | Component visibility |
| `z-index` | Number |  | 1100 | Component CSS `z-index` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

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
    <!-- usually placed once in App.vue, as a child of <bc-app> -->
    <bc-loading-overlay :visible="visible" :icon="icon" size="4xl" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      visible: false,
      icon: 'loading',
      count: 0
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
    }
  }
}
</script>
```
