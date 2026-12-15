# Alert (`bc-alert`)

Docs: https://bcq-ui.brandcompete.com/ui/alert/

The `alert` component is used to convey important information to the user through the use contextual [color](https://bcq-ui.brandcompete.com/content/colors/) and [variant](https://bcq-ui.brandcompete.com/content/colors/), similar to our [empty](https://bcq-ui.brandcompete.com/ui/empty/) and [banner](https://bcq-ui.brandcompete.com/ui/banner/) components, but more engaging.

## `<bc-alert>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:visible` | Boolean |  | true | Component visibility |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `dismissible` | Boolean |  | true | Allow dismiss on user click |
| `dismissIcon` | String |  | 'close-circle-outline' | Optional component [icon](https://bcq-ui.brandcompete.com/ui/icons/) |
| `elevation` | String |  | 'md' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `icon` | String |  | undefined | Optional component [icon](https://bcq-ui.brandcompete.com/ui/icons/) |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `labels` | Object |  | {} | Texts for screen readers and tooltips, merged over the defaults (so a partial object works, e.g. for translations): `{ dismiss: 'Close' }`, the name of the dismiss button |
| `padding` | Array |  | ['p-1'] | An array of CSS padding classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `roundness` | String |  | 'sm' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `unselectable` | Boolean |  | true | Apply `.select-none` CSS class to the root element |
| `variant` | String |  | 'outline' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |
| `update:visible` | Boolean | Emitted on updating the `v-model:visible` |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-alert v-model:visible="updateVisible" color="info" variant="soft" icon="information-outline" :class="['mb-4']">
      Version 2.4 is available. Restart the app to install it.
    </bc-alert>
    <bc-alert color="success" icon="check-circle-outline" :dismissible="false" :class="['mb-4']">
      Your changes have been saved.
    </bc-alert>
    <bc-alert color="caution" variant="solid" icon="alert-outline" :dismissible="false" :class="['mb-4']">
      Your trial ends in 3 days. <a href="#" :class="['underline']">Choose a plan</a>
    </bc-alert>
    <bc-alert v-model:visible="errorVisible" color="danger" variant="outline" icon="alert-circle-outline" size="md" roundness="md" elevation="none" :padding="['p-2']" :class="['mb-4']">
      Payment failed: the card was declined.
    </bc-alert>
    <bc-btn size="sm" variant="ghost" icon-left="restore" :disabled="updateVisible && errorVisible" @click="restore">Show dismissed alerts</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      updateVisible: true,
      errorVisible: true
    }
  },
  methods: {
    restore () {
      this.updateVisible = true
      this.errorVisible = true
    }
  }
}
</script>
```
