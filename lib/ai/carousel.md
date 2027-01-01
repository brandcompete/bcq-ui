# Carousel (`bc-carousel`, `bc-carousel-slide`)

Docs: https://bcq-ui.brandcompete.com/ui/carousel/

The `carousel` [component](https://bcq-ui.brandcompete.com/ui/) shows its `<bc-carousel-slide>`s one at a time, or several side by side with `slides-per-view`, moving or fading between them. Users switch slides with the arrows, the dots, the arrow keys or by swiping with touch, pen or mouse. The current slide is a `v-model`; `loop` follows the last slide with the first, and `autoplay` moves on every `interval`, with a play/pause button, waiting while the keyboard focus is in it. Slides can hold anything: images, cards or text.

## `<bc-carousel>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:slide` | Number |  | 0 | The index of the current slide (zero-based); with `slides-per-view` the first visible one |
| `arrows` | Boolean |  | true | Shows the previous/next buttons over the slides; without `loop` they hide at the ends |
| `auto-height` | Boolean |  | false | The carousel takes the current slide's height and animates it to the next one's, instead of the tallest slide's height; it follows the slide's content as it changes |
| `autoplay` | Boolean |  | false | Moves to the next slide every `interval` and shows a play/pause button. It waits while the keyboard focus is in the carousel, the mouse is over it (with `pause-on-hover`), a slide is dragged or the page is hidden, and starts paused when the user prefers reduced motion. Without `loop` it starts over after the last slide |
| `carousel-role` | Boolean |  | true | The WAI-ARIA carousel semantics: the named carousel region and the slides announced as they change. `false` leaves them to the content, e.g. [swipeable tabs](https://bcq-ui.brandcompete.com/ui/tabs/), whose panels are the slides |
| `color` | String |  | primary | The color of the current dot and the focus rings |
| `disabled` | Boolean |  | false | Disables the arrows, dots, swiping and autoplay |
| `dots` | Boolean |  | true | Shows one dot per position, the current one highlighted |
| `dots-inside` | Boolean |  | false | Shows the dots (and the play/pause button) over the bottom of the slides instead of below them |
| `duration` | Number |  | 400 | The length of the slide/fade animation in milliseconds |
| `elevation` | String |  | none | The shadow of the slides area |
| `gap` | Number |  | 0 | The space between slides in px, with `slides-per-view` |
| `height` | String |  | undefined | A fixed height for the slides area (e.g. `360px`); without it, the tallest slide decides |
| `icon-provider` | String |  | mdi | The icon provider of the arrow and play/pause icons |
| `inert` | Boolean |  | false | Makes the whole carousel inert |
| `interval` | Number |  | 5000 | Milliseconds between the slides with `autoplay` |
| `keyboard` | Boolean |  | true | The arrow keys (previous/next) and Home/End (first/last slide) while the focus is in the carousel |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults: `carousel`, `dots`, `goTo` (`{index}`), `next`, `pause`, `play`, `previous`, `slide` (`{index} of {total}`) |
| `loop` | Boolean |  | false | The last slide is followed by the first one (and the other way round): the slides move on instead of rewinding |
| `mouse-drag` | Boolean |  | true | Swiping with the mouse; `false` leaves swiping to touch and pens, so the slides' text can be selected with the mouse |
| `next-icon` | String |  | chevron-right | The icon of the next button |
| `pause-icon` | String |  | pause | The icon of the pause button |
| `pause-on-hover` | Boolean |  | false | Autoplay waits while the mouse is over the carousel |
| `play-icon` | String |  | play | The icon of the play button |
| `previous-icon` | String |  | chevron-left | The icon of the previous button |
| `roundness` | String |  | md | The roundness of the slides area |
| `slides-per-view` | Number |  | 1 | How many slides are shown side by side; the carousel moves one slide at a time |
| `swipe` | Boolean |  | true | Lets touch, pen and mouse drag the slides; a short press still clicks what is in the slide |
| `transition` | String |  | slide | `slide` or `fade` (fade shows one slide at a time) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:slide` | Number | Emitted on updating the `v-model:slide` |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The slides: `<bc-carousel-slide>` components |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `cancelSwipe()` | undefined | Gives up a swipe that has begun, e.g. when a second finger makes it a pinch; the slide moves back |
| `goTo(index)` | undefined | Moves to a slide |
| `next()` | undefined | Moves to the next slide |
| `pause()` | undefined | Stops autoplay |
| `play()` | undefined | Starts autoplay (needs the `autoplay` prop) |
| `previous()` | undefined | Moves to the previous slide |

## `<bc-carousel-slide>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `label` | String |  | undefined | The slide's name for screen readers, instead of "1 of 5" |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The slide's content |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-carousel ref="carousel" v-model:slide="slide" height="320px" dots-inside loop autoplay :interval="4000" elevation="sm">
      <bc-carousel-slide v-for="photo in photos" :key="photo">
        <img :src="`https://picsum.photos/seed/${photo}/960/540`" :alt="`Photo ${photo}`" :class="['block', 'w-full', 'h-full']" style="object-fit: cover" />
      </bc-carousel-slide>
    </bc-carousel>
    <bc-container :class="['mt-2', 'text-sm']">
      slide: {{ slide }}
      <bc-btn size="sm" :class="['ml-2']" @click="$refs.carousel.goTo(0)">First</bc-btn>
    </bc-container>
    <bc-heading tag="h3" font-size="md" :divider="false" :margin="['mt-5', 'mb-2']">Three slides per view</bc-heading>
    <bc-carousel :slides-per-view="3" :gap="12" :dots="false">
      <bc-carousel-slide v-for="(photo, index) in photos" :key="photo">
        <bc-card :class="['h-full']">
          <img :src="`https://picsum.photos/seed/${photo}/480/320`" :alt="`Photo ${photo}`" :class="['block', 'w-full']" />
          <bc-card-text>Card {{ index + 1 }}</bc-card-text>
        </bc-card>
      </bc-carousel-slide>
    </bc-carousel>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      slide: 0,
      photos: ['lake', 'forest', 'city', 'desert', 'coast', 'mountain']
    }
  }
}
</script>
```
