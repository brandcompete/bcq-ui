# Ajax Bar (`bc-ajax-bar`)

Docs: https://bcq-ui.brandcompete.com/ui/ajax-bar/

The `ajax-bar` [component](https://bcq-ui.brandcompete.com/ui/) is a thin line at the top or bottom of the page that shows activity while requests run, as on YouTube or GitHub. Place one in the app and drive it through the `bc-ajax-bar:start` and `bc-ajax-bar:stop` [event bus](https://bcq-ui.brandcompete.com/api/event-bus/) events, for example from axios interceptors, or through its methods. It counts parallel requests, stays hidden for quick ones (`skip-delay`) and creeps forward until the last one is done. It is decorative, so keep your own [loading states](https://bcq-ui.brandcompete.com/ui/circular-progress/) for screen readers. This site runs one for its page loads.

## `<bc-ajax-bar>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | String |  | 'primary' | One of the UI colors |
| `event-bus` | Boolean |  | true | Listens to `bc-ajax-bar:start` and `bc-ajax-bar:stop` on `this.$emitter`; off for a bar driven through its methods only |
| `fixed` | Boolean |  | true | Fixed to the viewport's edge; off: `position: absolute`, at the edge of the nearest positioned ancestor (e.g. a card) |
| `height` | Number |  | 3 | Height in px |
| `position` | String |  | 'top' | `'top'` or `'bottom'` |
| `reversed` | Boolean |  | false | Grows from right to left |
| `skip-delay` | Number |  | 250 | ms before the bar shows: requests finishing sooner never show it |
| `speed` | Number |  | 300 | ms between the fake steps forward while requests run; the steps get smaller towards the end, which the bar only reaches once they are done |
| `z-index` | Number |  | 1400 | The bar's `z-index`, above popovers and tooltips |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `start` | - | Emitted when the first request starts (also within `skip-delay`) |
| `stop` | - | Emitted when the last request stops, or on `done()` |
| `bc-ajax-bar:start` | undefined | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), listened to: the same as `start()`, unless `event-bus` is `false` |
| `bc-ajax-bar:stop` | undefined | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), listened to: the same as `stop()`, unless `event-bus` is `false` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `start()` | undefined | One more running request; the first one starts the bar. Every `start()` needs a `stop()` |
| `stop()` | undefined | One request less; the last one finishes the bar |
| `increment(amount)` | undefined | Moves the bar forward by `amount` (default 10), showing it at once |
| `set(value)` | undefined | Sets the bar to `value` (0 to 100), showing it at once; 100 finishes it |
| `done()` | undefined | Finishes the bar at once, however many requests are still running |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4', 'text-center']">
    <!-- usually one instance in App.vue; here it runs from the buttons -->
    <bc-ajax-bar color="discovery" :height="4" @start="running = true" @stop="running = false" />
    <p :class="['mb-3']">{{ running ? 'Loading…' : 'Idle' }}</p>
    <bc-btn :class="['m-1']" @click="request(1500)">One request</bc-btn>
    <bc-btn :class="['m-1']" @click="[1000, 2000, 3000].forEach(request)">Three parallel requests</bc-btn>
    <bc-btn :class="['m-1']" @click="request(100)">A quick request (never shown)</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      running: false
    }
  },
  methods: {
    // a fake request: in an app, axios interceptors emit these events
    request (duration) {
      this.$emitter.emit('bc-ajax-bar:start')
      setTimeout(() => {
        this.$emitter.emit('bc-ajax-bar:stop')
      }, duration)
    }
  }
}
</script>
```
