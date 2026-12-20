# Avatar (`bc-avatar`)

Docs: https://bcq-ui.brandcompete.com/ui/avatar/

The `avatar` component renders either text or image within a circular or tiled container. Internally, if the `src` prop is set, `avatar` is using our [lazy-image](https://bcq-ui.brandcompete.com/ui/lazy-image/) component. The `status` prop adds a [status dot](https://bcq-ui.brandcompete.com/ui/status-dot/) in the corner, e.g. online or busy. If you are looking for a way to stack avatars, check our [avatar-group](https://bcq-ui.brandcompete.com/ui/avatar-group/) component.

## `<bc-avatar>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `block` | Boolean |  | false | Render as `block` or `inline-block` level element |
| `border-width` | Number |  | 2 | Avatar `outline-width` if `variant` is `'outline'` |
| `color` | String |  | 'secondary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `elevation` | String |  | 'md' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `font-size` | String |  | 'md' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `font-weight` | String |  | 'semibold' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `icon` | String |  | undefined | [Icon](https://bcq-ui.brandcompete.com/ui/icon/), if it an icon avatar |
| `icon-provider` | String |  | undefined | [Icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider` if it is an icon avatar |
| `size` | String |  | '48px' | Component `width` and `height` |
| `src` | String |  | undefined | Image `src` if it is an image avatar |
| `status` | String |  | undefined | A [status dot](https://bcq-ui.brandcompete.com/ui/status-dot/) in the corner (on the circle's edge, or the square's corner with `tile`), a quarter of the avatar's size: `online`, `away`, `busy`, `offline` or a status of your own (give it a `color` and a `label` in `status-props`); screen readers hear its label |
| `status-props` | Object |  | {} | More props for the status dot, e.g. `{ pulse: true, label: 'Available' }` |
| `tile` | Boolean |  | false | Renders a square or as circle |
| `variant` | String |  | 'outline' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |

### Events

| Event | Payload | Description |
| --- | --- | --- |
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
    <!-- initials in the default slot -->
    <bc-container display="flex" :class="['align-items-center', 'gap-4', 'mb-4']">
      <bc-avatar v-for="person in people" :key="person.initials" :color="person.color" variant="soft">{{ person.initials }}</bc-avatar>
    </bc-container>
    <!-- icons and the solid variant -->
    <bc-container display="flex" :class="['align-items-center', 'gap-4', 'mb-4']">
      <bc-avatar icon="account" variant="solid" color="primary" />
      <bc-avatar icon="robot-outline" variant="solid" color="discovery" />
      <bc-avatar icon="domain" variant="outline" color="info" tile />
    </bc-container>
    <!-- images in several sizes -->
    <bc-container display="flex" :class="['align-items-center', 'gap-4']">
      <bc-avatar src="https://picsum.photos/seed/maria/200/200" size="32px" :border-width="1" />
      <bc-avatar src="https://picsum.photos/seed/jonas/200/200" size="48px" />
      <bc-avatar src="https://picsum.photos/seed/aiko/200/200" size="64px" color="success" :border-width="3" />
      <bc-avatar src="https://picsum.photos/seed/team/200/200" size="80px" tile elevation="lg" />
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      people: [
        { initials: 'MS', color: 'primary' },
        { initials: 'JK', color: 'success' },
        { initials: 'AT', color: 'caution' },
        { initials: 'LB', color: 'danger' }
      ]
    }
  }
}
</script>
```
