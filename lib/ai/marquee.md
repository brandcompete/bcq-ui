# Marquee (`bc-marquee`)

Docs: https://bcq-ui.brandcompete.com/ui/marquee/

The `marquee` [component](https://bcq-ui.brandcompete.com/ui/) moves its content sideways (or up and down) in an endless loop, for logo clouds, tickers or rows of links. It repeats the content as often as needed, keeps the same speed for long and short content, fades out at the edges and pauses on hover. Keyboard users can still reach every link: while the focus is inside, the content stands still and scrolls. Under reduced motion it only scrolls.

## `<bc-marquee>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `fade` | Boolean |  | true | Fades the content out at both edges |
| `fade-size` | String |  | '8%' | How long the fades at the edges are, any CSS length or percentage |
| `gap` | String |  | '0.75rem' | The space between the items, and between the end of the content and its next copy |
| `pause-on-hover` | Boolean |  | true | Stops moving while the mouse is over it |
| `paused` | Boolean |  | false | Stops moving |
| `reverse` | Boolean |  | false | Moves right instead of left (down instead of up with `vertical`) |
| `speed` | Number |  | 40 | Pixels per second, the same for long and short content |
| `vertical` | Boolean |  | false | Moves up (or down): give the marquee a height |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The content, its elements laid out in a row (a column when `vertical`). It is repeated as often as needed to fill the marquee; the copies are hidden from screen readers and their links and buttons are no Tab stops, but they can be clicked |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-marquee :class="['mb-3']">
      <bc-chip v-for="item in technologies" :key="item" :dismissible="false" variant="soft">{{ item }}</bc-chip>
    </bc-marquee>
    <bc-marquee reverse :speed="60" gap="2rem" :class="['mb-4']">
      <span v-for="item in technologies" :key="item" :class="['text-lg', 'font-bold', 'opacity-70']">{{ item }}</span>
    </bc-marquee>
    <!-- vertical: the marquee needs a height -->
    <bc-marquee vertical :speed="20" :style="{ height: '160px', maxWidth: '320px' }">
      <bc-card v-for="item in technologies" :key="item" elevation="none" :border-width="1">
        <bc-card-text :padding="['p-2']">{{ item }}</bc-card-text>
      </bc-card>
    </bc-marquee>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      technologies: ['Vue 3', 'Vite', 'TypeScript', 'Pinia', 'Vue Router', 'Utility CSS', 'Dark theme', 'Accessibility']
    }
  }
}
</script>
```
