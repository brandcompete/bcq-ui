# Lazy Image (`bc-lazy-image`)

Docs: https://bcq-ui.brandcompete.com/ui/lazy-image/

Extended HTML image tag with lazy loading and plenty of configuration options, used internally by our [ambient-image](https://bcq-ui.brandcompete.com/ui/ambient-image/) component.

## `<bc-lazy-image>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `alt` | String |  | undefined | What the image shows, for screen readers. Without it the image is decorative |
| `aspect-ratio` | String |  | '4/3' | Image CSS `aspect-ratio` |
| `background-size` | String |  | 'cover' | Background size, any possible value, supported in CSS |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `error-icon` | String |  | 'image-broken-variant' | Icon in case of image loading error |
| `height` | String |  | undefined | Image height, if set `aspect-ratio` will be ignored |
| `href` | String |  | undefined | URL/URI if `tag` is `'a'` |
| `icons-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `icons-size` | String |  | '3xl' | Icons font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `loading-icon` | String |  | 'loading' | Loading spinner icon |
| `options` | Object |  | { root: null, rootMargin: '200px', scrollMargin: '200px', threshold: 0 } | [IntersectionObserver](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API) options. By default the image loads shortly before it is scrolled into view |
| `src` | String | yes | undefined | Required image `src` |
| `tag` | String |  | 'figure' | HTML tag or Vue component in which the component will render. If you set `'a'` or `'router-link'`, you need to provide `'href'` or `'to'` attributes |
| `to` | String |  | undefined | Route if `tag` is `'router-link'` |
| `width` | String |  | undefined | Image width; the height then follows from `aspect-ratio`, unless `height` is set |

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
    <bc-grid>
      <bc-grid-col v-for="image in images" :key="image" :span="12" :sm="6" :md="4" :class="['p-1']">
        <bc-lazy-image :src="image" :title="image" aspect-ratio="4/3" @load="onLoad" @error="onError" />
      </bc-grid-col>
    </bc-grid>
    <p :class="['mt-2', 'opacity-70']">Loaded: {{ loaded }}, failed: {{ failed }} (each image loads when it scrolls into view)</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    const seeds = ['mountain', 'harbor', 'forest', 'desert', 'glacier', 'canyon', 'meadow', 'island']
    return {
      loaded: 0,
      failed: 0,
      // the last one doesn't exist and shows the error icon
      images: seeds.map(seed => `https://picsum.photos/seed/${seed}/800/600`).concat(['https://picsum.photos/missing-image.jpg'])
    }
  },
  methods: {
    onLoad () {
      this.loaded++
    },
    onError () {
      this.failed++
    }
  }
}
</script>
```
