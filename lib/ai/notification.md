# Notification (`bc-notification`)

Docs: https://bcq-ui.brandcompete.com/ui/notification/

Notifications provide short, timely, and relevant information about your app, sent from anywhere through the [event bus](https://bcq-ui.brandcompete.com/api/event-bus/). Internally, our notification component is using [alert](https://bcq-ui.brandcompete.com/ui/alert/) and supports all of its features. Since you are here, you might also want to check our [snackbar](https://bcq-ui.brandcompete.com/ui/snackbar/) anf [badge](https://bcq-ui.brandcompete.com/ui/badge/) component, which provide similar functionality.

## `<bc-notification>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `bottom` | Boolean |  | true | Render at the bottom or top of the screen |
| `elevation` | String |  | 'xl' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `margin` | Array |  | ['my-2'] | Notification margin(s) as specified in the [margin](https://bcq-ui.brandcompete.com/content/utility-css-classes/) utility CSS classes |
| `padding` | Array |  | ['px-3', 'py-2'] | Notifications container padding(s) as specified in the [padding](https://bcq-ui.brandcompete.com/content/utility-css-classes/) utility CSS classes |
| `right` | Boolean |  | true | Render on the right or left of the screen |
| `width` | String |  | '320px' | Component CSS `width` |
| `z-index` | Number |  | 1000 | Component CSS `z-index` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `bc-notification` | Object | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), listened to: adds a notification: `{ title, text, icon, dismissible, autoCloseDelay, color, variant, click }` |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-btn icon-left="email" color="info" @click="notifyMessage">New message</bc-btn>
      <bc-btn icon-left="check-circle" color="success" variant="soft" @click="notifySaved">Saved</bc-btn>
      <bc-btn icon-left="alert" color="danger" variant="outline" @click="notifyError">Sticky error</bc-btn>
    </bc-container>
    <p :class="['mt-2', 'opacity-70']">Clicked notifications: {{ clicks }}</p>
    <!-- usually placed once in App.vue, as a child of <bc-app> -->
    <bc-notification width="300px" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      clicks: 0
    }
  },
  methods: {
    notifyMessage () {
      this.$emitter.emit('bc-notification', {
        icon: 'email',
        title: 'Anna Schmidt',
        text: 'Can we move the review to 3 pm?',
        dismissible: true,
        autoCloseDelay: 5000,
        color: 'info',
        variant: 'solid',
        click: () => {
          this.clicks++
        }
      })
    },
    notifySaved () {
      this.$emitter.emit('bc-notification', {
        icon: 'check-circle',
        text: 'Your settings have been saved.',
        autoCloseDelay: 3000,
        color: 'success',
        variant: 'soft'
      })
    },
    notifyError () {
      // autoCloseDelay null keeps it open until dismissed
      this.$emitter.emit('bc-notification', {
        icon: 'alert',
        title: 'Upload failed',
        text: 'report-2026.pdf is larger than 10 MB.',
        dismissible: true,
        autoCloseDelay: null,
        color: 'danger',
        variant: 'solid'
      })
    }
  }
}
</script>
```
