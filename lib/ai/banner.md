# Banner (`bc-banner`)

Docs: https://bcq-ui.brandcompete.com/ui/banner/

A banner [component](https://bcq-ui.brandcompete.com/ui/) is a prominent UI element, similar to [alert](https://bcq-ui.brandcompete.com/ui/alert/) and [empty](https://bcq-ui.brandcompete.com/ui/empty/) used to display important messages, announcements, or status updates at the top or within a section of an interface. It helps draw the user's attention to key information such as alerts, promotions, or guidance while maintaining visual consistency with the overall design.

## `<bc-banner>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:visible` | Boolean |  | false | Visibility state |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `dismissible` | Boolean |  | false | Allow dismiss on user click |
| `dismissIcon` | String |  | 'close' | Optional component [icon](https://bcq-ui.brandcompete.com/ui/icons/) |
| `elevation` | String |  | 'none' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `padding` | Array |  | ['p-2'] | An array of CSS padding classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `roundness` | String |  | 'none' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `size` | String |  | 'lg' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `x-align` | String |  | 'center' | One of the alignment [utility](https://bcq-ui.brandcompete.com/content/utility-css-classes/) CSS classes |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:visible` | Boolean | Emitted on `visible` prop value change |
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
    <bc-banner v-model:visible="cookies" dismissible size="md" roundness="md" :class="['mb-4']">
      This site uses cookies to remember your preferences.
    </bc-banner>
    <bc-banner v-model:visible="maintenance" color="caution" variant="soft" size="md" roundness="md" x-align="left" :class="['mb-4']">
      Scheduled maintenance on Saturday, 02:00 - 04:00 UTC. The dashboard will be read-only.
    </bc-banner>
    <bc-banner v-model:visible="saved" color="success" variant="outline" size="md" roundness="md" dismissible dismiss-icon="check" :class="['mb-4']">
      Your profile was saved.
    </bc-banner>
    <bc-banner v-model:visible="trial" color="discovery" variant="solid" size="sm" elevation="md" :padding="['p-4']" :class="['mb-4']">
      Your trial ends in 5 days. Upgrade to keep your projects.
    </bc-banner>
    <bc-btn variant="outline" icon-left="refresh" :disabled="cookies && saved" @click="reset">Show dismissed banners</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      cookies: true,
      maintenance: true,
      saved: true,
      trial: true
    }
  },
  methods: {
    reset () {
      this.cookies = true
      this.saved = true
    }
  }
}
</script>
```
