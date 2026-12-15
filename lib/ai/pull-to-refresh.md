# Pull to Refresh (`bc-pull-to-refresh`)

Docs: https://bcq-ui.brandcompete.com/ui/pull-to-refresh/

The `pull-to-refresh` [component](https://bcq-ui.brandcompete.com/ui/) reloads its content when the user pulls it down at the top, as in mobile apps. It is meant for app-like pages: lists in a scroll container (where the browser's own gesture doesn't work) and installed web apps, which have no browser gesture at all. Releasing past `distance` emits `refresh` with a `done` callback (or use `v-model:refreshing`), and the `indicator` slot replaces the default spinner. Pulling is a touch gesture (`mouse-pull` adds the mouse), so keep a refresh button for keyboard and desktop users: it can call `trigger()`.

## `<bc-pull-to-refresh>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:refreshing` | Boolean |  | false | Whether it is refreshing: set to `true` by a pull, and the refresh ends when it is set back to `false` (or the `done` callback is called). Setting it to `true` from outside shows the refreshing state without a `refresh` event |
| `color` | String |  | primary | The UI color of the indicator once releasing refreshes |
| `disabled` | Boolean |  | false | Turns pulling off |
| `distance` | Number |  | 80 | How far, in px, the content must be pulled for releasing to refresh; the content stays this far down while refreshing |
| `elevation` | String |  | md | The shadow of the default indicator |
| `icon` | String |  | arrow-down | The default indicator's icon, turning while pulled |
| `icon-provider` | String |  | mdi | The icon font |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults: `{ refreshing: 'Refreshing…' }`, announced when a refresh starts |
| `max-distance` | Number |  | 140 | How far, in px, the content follows the pull |
| `mouse-pull` | Boolean |  | false | Lets a mouse pull too (dragging down); otherwise only touch |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `refresh` | Function | Emitted when released past `distance` or on `trigger()`, with a `done` callback ending the refresh |
| `update:refreshing` | Boolean | Emitted on updating the `v-model:refreshing` |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The content |
| `indicator` | The indicator above the content, given `{ progress, ready, refreshing, distance }` (`progress` from 0 to 1 on the way to `distance`, `ready` once releasing refreshes, `distance` the current pull in px) |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `trigger()` | undefined | Refreshes as if pulled, e.g. from a refresh button |
| `finish()` | undefined | Ends the refresh |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-btn :class="['mb-2']" @click="$refs.list.trigger()">Refresh</bc-btn>
    <!-- the app's scroll container: overscroll-behavior stops pulls from scrolling the page -->
    <div :style="{ height: '360px', overflowY: 'auto', overscrollBehaviorY: 'contain', border: '1px solid rgba(127, 127, 127, .3)', borderRadius: '8px' }">
      <bc-pull-to-refresh ref="list" mouse-pull @refresh="refresh">
        <p v-for="item in items" :key="item" :class="['p-3', 'm-0']">{{ item }}</p>
      </bc-pull-to-refresh>
    </div>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      count: 8,
      items: Array.from({ length: 8 }, (value, index) => `Item ${8 - index}`)
    }
  },
  methods: {
    // done() ends the refresh, e.g. once the data has loaded
    refresh (done) {
      setTimeout(() => {
        this.count++
        this.items.unshift(`Item ${this.count}`)
        done()
      }, 1000)
    }
  }
}
</script>
```
