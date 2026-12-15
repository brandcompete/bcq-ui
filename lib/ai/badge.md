# Badge (`bc-badge`)

Docs: https://bcq-ui.brandcompete.com/ui/badge/

The `badge` component is a simple onscreen notification that can be added to virtually any suitable BCQ component as shown on the demo below. It is generally used to emphasize the number of items and is essentially less functional than our full-featured [notification](https://bcq-ui.brandcompete.com/ui/notification/) and [snackbar](https://bcq-ui.brandcompete.com/ui/snackbar/) components.

## `<bc-badge>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:visible` | Boolean |  | true | Toggle badge visibility |
| `color` | String |  | 'danger' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `font-weight` | String |  | 'bold' |  |
| `icon` | String |  | undefined | Optionally, show [icon](https://bcq-ui.brandcompete.com/ui/icon/), instead of `value` |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `offset` | Number |  | 2 | Badge offset, relative to the target element, `0` to `8` |
| `placement` | String |  | 'top-right' | Badge placement, relative to the target element, one of `'top-right'`, `'bottom-right'`, `'bottom-left'` and `'top-left'` |
| `roundness` | String |  | 'full' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `value` | Number \| String |  | undefined | Badge value/text |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:visible` | Boolean | Emitted on `visibility` update |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container display="flex" :class="['align-items-center', 'gap-6', 'mb-4']">
      <!-- a counter on an icon -->
      <bc-badge :value="messages" v-model:visible="hasMessages">
        <bc-icon name="email-outline" :size="2" />
      </bc-badge>
      <!-- an icon instead of a value, other color and placement -->
      <bc-badge icon="check" color="success" placement="bottom-right">
        <bc-avatar src="https://picsum.photos/seed/maria/200/200" />
      </bc-badge>
      <bc-badge value="new" color="info" placement="top-left">
        <bc-btn variant="outline">Reports</bc-btn>
      </bc-badge>
    </bc-container>
    <bc-container display="flex" :class="['gap-2']">
      <bc-btn size="sm" icon-left="email-plus-outline" @click="receive">New message</bc-btn>
      <bc-btn size="sm" variant="ghost" icon-left="email-open-outline" :disabled="!hasMessages" @click="readAll">Mark all as read</bc-btn>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      messages: 3,
      hasMessages: true
    }
  },
  methods: {
    receive () {
      this.messages++
      this.hasMessages = true
    },
    readAll () {
      this.messages = 0
      this.hasMessages = false
    }
  }
}
</script>
```
