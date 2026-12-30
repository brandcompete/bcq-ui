# Icon (`bc-icon`)

Docs: https://bcq-ui.brandcompete.com/ui/icon/

The `icon` component renders a glyph from an icon font. It outputs an empty element (`<i>` by default) with the classes `<provider> <provider>-<name>`, e.g. `mdi mdi-account` for `name="account"`, sized in `em` with the `size` prop, so it scales with the surrounding text and takes the current text color.

Our default icon font provider is [Material Design Icons](https://pictogrammers.com/library/mdi/) (`'mdi'`), whose CSS (`@mdi/font`) is already set up in projects made with [create becquerel](https://bcq-ui.brandcompete.com/getting-started/quick-start/). You can use any other icon font with the same class pattern, such as [Font Awesome](https://fontawesome.com/) (`'fa'`) or [Bootstrap Icons](https://icons.getbootstrap.com/) (`'bi'`): load its CSS and set the `provider` prop to its prefix. Fonts that render icons from text ligatures (e.g. Google's Material Symbols) are not supported, as the component has no content.

Set `tag` to render it as a link or another element, e.g. `tag="a"` with an `href`. Click on any icon in the list below to copy its name.

Make sure you also check our [svg-icon](https://bcq-ui.brandcompete.com/ui/svg-icon/) component that uses sprites and allows you to add only the icons you need instead of including thousands of unused glyphs.

## `<bc-icon>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `name` | String |  | 'home' | Icon name without the provider prefix, e.g. `'account'` for `mdi-account`. Browse the Material Design icons below |
| `provider` | String |  | 'mdi' | Icon font class prefix. The rendered classes are `<provider> <provider>-<name>`, e.g. `'mdi'` (Material Design Icons), `'fa'` (Font Awesome), `'bi'` (Bootstrap Icons). The font's CSS must be loaded by your app |
| `size` | Number\|String |  | 1.5 | CSS `font-size` in `em` units, relative to the parent's font size. The unit is appended automatically, so pass a plain number such as `2` or `'2'` |
| `tag` | String |  | 'i' | HTML tag or Vue component to render. With `'a'` or `'router-link'` also set the `href` or `to` attribute |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events, e.g. `@click`, passed to the root element |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-4', 'mb-4']">
      <bc-icon v-for="size in sizes" :key="size" name="rocket-launch-outline" :size="size" :title="`size ${size}`" />
    </bc-container>
    <!-- sized in em and colored with the text, so it follows the surrounding text -->
    <p :class="['text-lg', 'mb-4']">
      <bc-icon name="map-marker-outline" :size="1" /> Berlin, Germany
      <bc-icon name="weather-partly-cloudy" :size="1" :class="['ml-4']" /> 14 °C
    </p>
    <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-4', 'mb-4']">
      <bc-icon :name="liked ? 'heart' : 'heart-outline'" :class="['cursor-pointer']" title="Like" @click="liked = !liked" />
      <span :class="['opacity-70']">{{ liked ? 'Liked' : 'Click the heart' }}</span>
      <bc-icon name="github" tag="a" href="https://github.com/vuejs/core" target="_blank" title="Vue on GitHub" />
      <bc-icon name="email-outline" tag="a" href="mailto:support@example.com" title="Email support" />
    </bc-container>
    <!-- any icon font with the same class pattern works: Bootstrap Icons use the 'bi' prefix -->
    <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-4']">
      <bc-icon v-for="name in bootstrapIcons" :key="name" provider="bi" :name="name" />
    </bc-container>
  </bc-container>
</template>
<script>
const BOOTSTRAP_ICONS_CSS = 'https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css'

export default {
  name: 'PageExample',
  data () {
    return {
      liked: false,
      sizes: [1, 1.5, 2, 3],
      bootstrapIcons: ['alarm', 'bicycle', 'camera', 'cup-hot', 'globe2']
    }
  },
  mounted () {
    // mdi comes with bcq-ui; other icon fonts need their own stylesheet
    if (!document.querySelector(`link[href="${BOOTSTRAP_ICONS_CSS}"]`)) {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = BOOTSTRAP_ICONS_CSS
      document.head.appendChild(link)
    }
  }
}
</script>
```
