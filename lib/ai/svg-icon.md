# SVG Icon (`bc-svg-icon`)

Docs: https://bcq-ui.brandcompete.com/ui/svg-icon/

Our `svg-icon` is a lightweight [component](https://bcq-ui.brandcompete.com/ui/) designed to render [icons](https://bcq-ui.brandcompete.com/ui/icon/) from SVG sprites efficiently. Instead of relying on bulky icon fonts with thousands of unused glyphs, it lets developers include only the specific icons their project needs, reducing bundle size. This approach improves performance and keeps asset management explicit and maintainable. It is especially useful in performance-sensitive apps where every kilobyte counts.

For the demo below, we have used icons, provided by [FlatIcon](https://www.flaticon.com/), where you could find virtually any SVG icon you might need.

## `<bc-svg-icon>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `block` | Boolean |  | false | Render as `block` or `inline-block` level element |
| `color` | String |  | '#000000' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `name` | String | yes | undefined | Required icon name, essentially the symbol `id` in your SVG sprite |
| `size` | String |  | '24px' | Icon `height` and `width` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- the sprite: usually one component in App.vue; symbols without their own fill/stroke take the icon's color -->
    <svg width="0" height="0" :class="['absolute']" aria-hidden="true">
      <symbol id="heart" viewBox="0 0 24 24">
        <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3 1.7-1.8 3.2-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" />
      </symbol>
      <symbol id="star" viewBox="0 0 24 24">
        <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
      </symbol>
      <symbol id="chevron-down" viewBox="0 0 24 24">
        <path d="M6 9l6 6 6-6" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      </symbol>
    </svg>
    <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-4', 'mb-4']">
      <bc-svg-icon v-for="name in icons" :key="name" :name="name" color="#42d392" />
    </bc-container>
    <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-4', 'mb-4']">
      <bc-svg-icon v-for="size in sizes" :key="size" name="heart" color="#e5484d" :size="size" />
    </bc-container>
    <bc-btn variant="outline" @click="favorite = !favorite">
      <bc-svg-icon name="star" size="18px" :color="favorite ? '#f5a524' : '#888888'" />
      <span :class="['ml-2']">{{ favorite ? 'Favorite' : 'Add to favorites' }}</span>
    </bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      favorite: false,
      icons: ['heart', 'star', 'chevron-down'],
      sizes: ['16px', '24px', '32px', '48px']
    }
  }
}
</script>
```
