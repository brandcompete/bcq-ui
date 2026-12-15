# Aspect Ratio (`v-aspect-ratio`)

Docs: https://bcq-ui.brandcompete.com/directives/aspect-ratio/

The `v-aspect-ratio` directive can be used to fix any section to a specific aspect ratio regardless of the screen size. To use it, simply add `v-aspect-ratio="width/height"` to any HTML element or Vue component. Internally, `v-aspect-ratio` is being used in our [lazy-image](https://bcq-ui.brandcompete.com/ui/lazy-image/) component.

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col v-for="item in ratios" :key="item.ratio" :span="12" :md="4" :class="['p-2']">
        <bc-card elevation="none" :class="['overflow-hidden']">
          <!-- the image fills a box of the given ratio -->
          <bc-container v-aspect-ratio="item.ratio" :class="['w-full']">
            <img :src="item.image" :alt="item.label" :class="['w-full', 'h-full', 'block']" :style="{ objectFit: 'cover' }" />
          </bc-container>
          <bc-card-text :class="['p-2', 'text-center']">
            {{ item.label }} ({{ item.ratio }})
          </bc-card-text>
        </bc-card>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      ratios: [
        { ratio: '16/9', label: 'Video', image: 'https://picsum.photos/seed/mountains/800/450' },
        { ratio: '1/1', label: 'Avatar', image: 'https://picsum.photos/seed/portrait/600/600' },
        { ratio: '3/4', label: 'Poster', image: 'https://picsum.photos/seed/city/600/800' }
      ]
    }
  }
}
</script>
```
