# Particles (`bc-particles`, `$bcq`, `bc-confetti`)

Docs: https://bcq-ui.brandcompete.com/ui/particles/

The `particles` [component](https://bcq-ui.brandcompete.com/ui/) is a decorative canvas of soft dots drifting out of an element, now and then a faster burst with a ring, as behind the logo on the [home page](https://bcq-ui.brandcompete.com/). The colors can be any CSS colors or theme color names, weighted if you like. It can run all the time or only while `active`, e.g. while a button is hovered, and stops drawing when off screen, in hidden tabs, and under reduced motion.

## `<bc-particles>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `active` | Boolean |  | true | Whether new particles appear. Switched on, it starts with a burst; switched off, the particles already out fade and the animation stops, e.g. for an effect only while something is hovered |
| `burst-interval` | Array |  | [3500, 7000] | The pause between two bursts, a random number of milliseconds between the two values |
| `burst-size` | Number |  | 8 | How many fast particles a burst sends out |
| `bursts` | Boolean |  | true | Sends out a burst (fast particles and a ring) now and then while `active` |
| `colors` | Array |  | ['#42d392', '#5f8bef'] | The particles' colors, one picked at random per particle: CSS colors, [theme color](https://bcq-ui.brandcompete.com/content/colors/) names (their solid shade in the current theme, also [custom colors](https://bcq-ui.brandcompete.com/api/theme-builder/)), or `{ color, weight }` objects to pick some colors more often |
| `fill` | Boolean |  | true | Covers the positioned parent element (`position: absolute`, inset 0); `false` leaves the canvas's size to your own CSS |
| `life` | Array |  | [3.5, 7] | How long a particle lives, a random number of seconds between the two values |
| `max-particles` | Number |  | 90 | The most particles alive at once (raise it for big confetti bursts) |
| `mode` | String |  | 'glow' | `glow`: soft dots drifting out, bursts with rings; `confetti`: paper pieces in solid colors shooting up from the source, then falling, swaying and tumbling (no rings; `burst()` pops a handful, with `active` they keep coming) |
| `rate` | Number |  | 14 | New particles per second while `active` |
| `ring-color` | String |  | undefined | The color of the bursts' rings (a CSS color or theme color name); without it, a random particle color per ring |
| `rings` | Boolean |  | true | Draws a growing ring with every burst |
| `source` | String\|Object\|Function |  | undefined | Where the particles come from: an element, a selector, a viewport point `{ x, y }`, or a function returning one of these (e.g. `() => $refs.logo`, as refs aren't set yet when the particles mount); without it, the center of the canvas |
| `spread` | Number |  | 1 | How far the particles and rings go: their speed and the rings' size are multiplied by it, e.g. `0.4` for a small element |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `burst()` | undefined | Sends out a burst now, also while not `active`; the source's position is measured again first |

## `$bcq`

### Methods

| Method | Returns | Description |
| --- | --- | --- |
| `confetti(options)` | undefined | `this.$bcq.confetti()`: pops confetti over the window with the app's `<bc-confetti />` (rendered once, e.g. in `App.vue`), the same as its `burst(options)`; e.g. `this.$bcq.confetti({ source: $event })` in a click handler. More one-line calls on [Messages and Dialogs](https://bcq-ui.brandcompete.com/api/messages-and-dialogs/) |

## `<bc-confetti>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `colors` | Array |  | ['#42d392', '#5f8bef', '#ffc145', '#ff4f81', '#ff7a59'] | The confetti's colors, as the particles' `colors`; a burst's own `colors` replace them |
| `count` | Number |  | 80 | Pieces per burst; a burst's own `count` replaces it |
| `event-bus` | Boolean |  | true | Whether [$bcq.confetti()](https://bcq-ui.brandcompete.com/api/messages-and-dialogs/) and the `bc-confetti:burst` event reach it |
| `life` | Array |  | [2.5, 4.5] | How long a piece lives, a random number of seconds between the two values |
| `max-particles` | Number |  | 400 | The most pieces at once |
| `spread` | Number |  | 1 | How far the pieces fly; a burst's own `spread` replaces it |
| `z-index` | Number |  | 1500 | Above dialogs, popovers and the loading overlay |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `bc-confetti:burst` | Object | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), listened to (with `event-bus`): the same as `burst()`, sent by [$bcq.confetti()](https://bcq-ui.brandcompete.com/api/messages-and-dialogs/) |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `burst(options)` | undefined | Pops confetti over the window: `options` `{ source, colors, count, spread }`, `source` an element, a selector, a pointer event (its point) or a viewport point `{ x, y }`; without one, the window's center. Nothing under reduced motion |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- bc-particles covers its positioned parent -->
    <div :class="['relative', 'overflow-hidden', 'flex', 'align-items-center', 'justify-content-center', 'border-round-md', 'mb-4']" :style="{ height: '280px' }">
      <bc-particles ref="particles" :colors="['success', 'info', { color: '#ff7a59', weight: 2 }]" :source="() => $refs.logo" />
      <span ref="logo" :class="['relative', 'text-4xl']">⚛</span>
    </div>
    <bc-btn variant="soft" :class="['mr-2']" @click="$refs.particles.burst()">Burst</bc-btn>
    <!-- particles only while hovered -->
    <span :class="['relative', 'inline-block']" @pointerenter="hovered = true" @pointerleave="hovered = false">
      <bc-particles :active="hovered" :spread="0.4" :rate="20" />
      <bc-btn :class="['relative']">Hover me</bc-btn>
    </span>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      hovered: false
    }
  }
}
</script>
```
