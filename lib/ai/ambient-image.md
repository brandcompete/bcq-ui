# Ambient Image (`bc-ambient-image`)

Docs: https://bcq-ui.brandcompete.com/ui/ambient-image/

Our `ambient-image` is a component that can be used to add colored shadows to images. As shown on the demos below the shadow accepts the colors of the image creating beautiful and fully configurable ambience via handy props for `blur`, `spread`, `ambience`, `opacity` etc. Make sure you also check our [lazy-image](https://bcq-ui.brandcompete.com/ui/lazy-image/) component and the [aspect-ratio](https://bcq-ui.brandcompete.com/directives/aspect-ratio/) directive.

## `<bc-ambient-image>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `alt` | String |  | undefined | What the image shows, for screen readers. Without it the image is decorative |
| `aspect-ratio` | String |  | '4/3' | Image CSS `aspect-ratio` |
| `background-size` | String |  | 'cover' | Background size, any possible value, supported in CSS |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `blur` | Number |  | 14 | Ambience blur factor |
| `error-icon` | String |  | 'image-broken-variant' | Icon in case of image loading error |
| `height` | String |  | undefined | Image height, if set `aspect-ratio` will be ignored |
| `href` | String |  | undefined | URL/URI if `tag` is `'a'` |
| `icons-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `icons-size` | String |  | '3xl' | Icons font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `loading-icon` | String |  | 'loading' | Loading spinner icon |
| `opacity` | Number |  | 0.9 | Ambience opacity, `0` (fully transparent) to `1` (fully opaque) |
| `options` | Object |  | { root: null, rootMargin: '200px', scrollMargin: '200px', threshold: 0 } | [IntersectionObserver](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API) options. By default the image loads shortly before it is scrolled into view |
| `roundness` | String |  | 'xl' |  |
| `spread` | Number |  | 14 | Ambience spread |
| `src` | String | yes | undefined | Required image `src` |
| `tag` | String |  | 'figure' | HTML tag or Vue component in which the component will render. If you set `'a'` or `'router-link'`, you need to provide `'href'` or `'to'` attributes |
| `to` | String |  | undefined | Route if `tag` is `'router-link'` |
| `width` | String |  | undefined | Image width, if set `aspect-ratio` will be ignored |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `load` | { src: String, el: HTMLElement, component: Proxy(Object) } | Emitted on image `load` |
| `error` | { src: String, el: HTMLElement, component: Proxy(Object) } | Emitted on image `error` |
| `default` | Default | Default JavaScript events |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid :class="['mb-4']">
      <bc-grid-col :span="12" :md="4" :class="['p-2']">
        <bc-slider v-model:value="opacity" label="Opacity" :min="0" :max="1" :step="0.1" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="4" :class="['p-2']">
        <bc-slider v-model:value="spread" label="Spread" :min="0" :max="20" />
      </bc-grid-col>
      <bc-grid-col :span="12" :md="4" :class="['p-2']">
        <bc-slider v-model:value="blur" label="Blur" :min="0" :max="20" />
      </bc-grid-col>
    </bc-grid>
    <!-- the glow behind each image is made from the image itself -->
    <bc-grid>
      <bc-grid-col v-for="photo in photos" :key="photo" :span="12" :md="4" :class="['p-4']">
        <bc-ambient-image :src="`https://picsum.photos/seed/${photo}/600/450`" :opacity="opacity" :spread="spread" :blur="blur" @load="loaded++" />
      </bc-grid-col>
    </bc-grid>
    <p :class="['text-sm', 'mt-2', 'opacity-70']">{{ loaded }} of {{ photos.length }} images loaded</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      opacity: 0.9,
      spread: 14,
      blur: 14,
      loaded: 0,
      photos: ['lake', 'desert', 'forest']
    }
  }
}
</script>
```
