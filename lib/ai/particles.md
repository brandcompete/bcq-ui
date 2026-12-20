# Particles (`bc-particles`)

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
| `max-particles` | Number |  | 90 | The most particles alive at once |
| `rate` | Number |  | 14 | New particles per second while `active` |
| `ring-color` | String |  | undefined | The color of the bursts' rings (a CSS color or theme color name); without it, a random particle color per ring |
| `rings` | Boolean |  | true | Draws a growing ring with every burst |
| `source` | String\|Object\|Function |  | undefined | Where the particles come from: an element, a selector, or a function returning an element (e.g. `() => $refs.logo`, as refs aren't set yet when the particles mount); without it, the center of the canvas |
| `spread` | Number |  | 1 | How far the particles and rings go: their speed and the rings' size are multiplied by it, e.g. `0.4` for a small element |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `burst()` | undefined | Sends out a burst now, also while not `active` |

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
