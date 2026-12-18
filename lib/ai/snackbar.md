# Snackbar (`bc-snackbar`)

Docs: https://bcq-ui.brandcompete.com/ui/snackbar/

A lightweight message with an action button which briefly displays at the bottom or top of the screen, sent from anywhere in the app through the [event bus](https://bcq-ui.brandcompete.com/api/event-bus/). Since you are here, you might also want to check our [notification](https://bcq-ui.brandcompete.com/ui/notification/) component, which provides similar functionality but with a lot more customization options and notifications stacking or [badge](https://bcq-ui.brandcompete.com/ui/badge/) for contextual notifications.

## `<bc-snackbar>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `bottom` | Boolean |  | true | Render at the bottom or top of the page |
| `dismiss-icon` | String |  | 'close-circle-outline' | Dismiss icon |
| `elevation` | String |  | 'xl' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `labels` | Object |  | {} | Texts for screen readers and tooltips, merged over the defaults (so a partial object works, e.g. for translations): `{ dismiss: 'Close' }`, the name of the dismiss button |
| `offset` | Number |  | 3 | Snackbar top or bottom offset. Value should be between `0` and `8` |
| `padding` | Array |  | ['p-2'] | An array of CSS padding classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `roundness` | String |  | 'sm' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `width` | String |  | '260px' | Component CSS `width` |
| `z-index` | Number |  | 1000 | Component CSS `z-index` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `bc-snackbar:message` | Object | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), listened to: shows the message: `{ message, autoCloseDelay, color, variant }` |
| `default` | Default | Default JavaScript events |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-btn icon-left="content-copy" @click="send('Link copied to the clipboard', 'primary', 'solid', 3000)">Copy link</bc-btn>
      <bc-btn icon-left="archive" color="success" variant="soft" @click="send('3 conversations archived', 'success', 'soft', 3000)">Archive</bc-btn>
      <bc-btn icon-left="wifi-off" color="caution" variant="outline" @click="send('You are offline. Changes will sync later.', 'caution', 'solid', null)">Go offline (sticky)</bc-btn>
    </bc-container>
    <!-- usually placed once in App.vue, as a child of <bc-app> -->
    <bc-snackbar width="320px" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  methods: {
    send (message, color, variant, autoCloseDelay) {
      // autoCloseDelay null keeps the message until it is dismissed
      this.$emitter.emit('bc-snackbar:message', {
        message,
        color,
        variant,
        autoCloseDelay
      })
    }
  }
}
</script>
```
