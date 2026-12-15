# Skeleton Loader (`bc-skeleton-loader`)

Docs: https://bcq-ui.brandcompete.com/ui/skeleton-loader/

Loader showing skeleton view while data is being loaded to improve UX. For different application scenarios, you should also have a look at our [loading-overlay](https://bcq-ui.brandcompete.com/ui/loading-overlay/) and [progressbar](https://bcq-ui.brandcompete.com/ui/progressbar/) components.

## `<bc-skeleton-loader>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `animation` | String |  | 'pulse' | One of the CSS [animations](https://bcq-ui.brandcompete.com/content/css-animations/) or `'none'` |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `color` | String |  | 'secondary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `elevation` | String |  | 'md' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `height` | String |  | '16px' | CSS `height` in any suitable unit. Width can be set directly in a `style` attribute or via the [width](https://bcq-ui.brandcompete.com/content/utility-css-classes/) utility CSS classes |
| `roundness` | String |  | 'full' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-card>
      <bc-card-text v-if="loading">
        <bc-container :class="['flex', 'align-items-center', 'gap-2', 'mb-4']">
          <bc-skeleton-loader height="48px" :block="false" :style="{ width: '48px' }" />
          <bc-container :class="['flex-grow-1']">
            <bc-skeleton-loader :class="['w-6', 'mb-2']" />
            <bc-skeleton-loader height="12px" :class="['w-4']" color="info" variant="soft" />
          </bc-container>
        </bc-container>
        <bc-skeleton-loader v-for="(width, index) in ['w-full', 'w-full', 'w-9']" :key="index" animation="none" variant="soft" roundness="sm" :class="[width, 'mb-2']" />
      </bc-card-text>
      <bc-card-text v-else>
        <bc-container :class="['flex', 'align-items-center', 'gap-2', 'mb-4']">
          <bc-avatar icon="account" size="48px" />
          <bc-container>
            <bc-container :class="['font-bold']">Anna Schmidt</bc-container>
            <bc-container :class="['opacity-50', 'text-sm']">Product designer, Berlin</bc-container>
          </bc-container>
        </bc-container>
        <p>Designs the onboarding flow and the dashboard of the mobile app. Previously worked on design systems for e-commerce.</p>
      </bc-card-text>
    </bc-card>
    <bc-btn size="sm" icon-left="reload" :class="['mt-4']" @click="reload">Reload profile</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      loading: true
    }
  },
  mounted () {
    this.reload()
  },
  methods: {
    reload () {
      this.loading = true
      setTimeout(() => {
        this.loading = false
      }, 2500)
    }
  }
}
</script>
```
