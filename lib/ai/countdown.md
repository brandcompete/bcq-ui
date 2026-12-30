# Countdown (`bc-countdown`)

Docs: https://bcq-ui.brandcompete.com/ui/countdown/

Shows the time left until a date, or counts down a number of seconds, for launches, sales, deadlines, session timeouts and "send again" buttons. It comes as boxes, a clock or plain text, with the unit names in the visitor's language, and the default slot lets you build your own look, such as a ring. It follows the clock, so it stays right in background tabs. Screen readers can read the time at any moment and are told when it is up. For "3 minutes ago", see [relative time](https://bcq-ui.brandcompete.com/ui/relative-time/).

## `<bc-countdown>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `animated` | Boolean |  | true | The digits roll when they change (`units` and `clock`), not with reduced motion |
| `color` | String |  | primary | Color of the boxes |
| `duration` | Number |  | undefined | Seconds to count down from, starting when the component appears. Wins over `value` |
| `hide-empty` | Boolean |  | false | Leaves out the units before the first one that is not 0; a clock keeps minutes and seconds |
| `label` | String |  | undefined | Name for screen readers, e.g. `Sale ends in` |
| `labels` | Object |  | {} | Texts, merged over the defaults: `finished` (`Time is up`), announced to screen readers at the end |
| `label-style` | String |  | long | The unit names, in the language of `locale`: `long` (days), `short`, `narrow` (d) or `none` |
| `locale` | String |  | undefined | Language of the unit names and digits, e.g. `de-DE`; the browser's by default |
| `max-unit` | String |  | day | The largest unit: `day`, `hour`, `minute` or `second`. It takes what the units above it would hold (49 hours) |
| `min-unit` | String |  | second | The smallest unit, rounded up, so 0 is only shown when the time is up |
| `mode` | String |  | units | `units`: a box with a label per unit; `clock`: 02:03:04; `text`: 2 hours, 3 minutes |
| `padded` | Boolean |  | true | Numbers with two digits (05) |
| `paused` | Boolean |  | false | Stops the countdown. A `duration` goes on where it stopped, a `value` catches up with the clock |
| `roundness` | String |  | md | Roundness of the boxes |
| `separator` | String |  | : | Between the numbers of a `clock` |
| `size` | String |  | undefined | Font size of the numbers: `3xl` by default for `units`, the size of the text around it for `clock` and `text` |
| `value` | String \| Number \| Date |  | undefined | The moment to count down to: a `Date`, a timestamp or an ISO string. A date without a time is midnight where the visitor is |
| `variant` | String |  | soft | Look of the boxes, e.g. `solid`, `outline`, or `none` for plain numbers |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `finish` | undefined | The time is up. Not emitted when `value` was already past |
| `tick` | Object | The shown time changed; the same object as the scope of the default slot |

### Slots

| Slot | Description |
| --- | --- |
| `default` | Your own look. Scope: `{ days, hours, minutes, seconds, remaining, progress, text, finished }`; `remaining` is in milliseconds, `progress` goes from 1 to 0 (only with `duration`) |
| `finished` | Shown instead when the time is up, also when it was up from the start |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `restart()` | undefined | Starts a `duration` again from its beginning |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4', 'text-center']">
    <!-- until a date -->
    <bc-countdown :value="launch" label="Launch in" :class="['mb-4']">
      <template #finished>We are live!</template>
    </bc-countdown>
    <!-- a number of seconds -->
    <bc-btn :disabled="waiting" @click="waiting = true">
      <template v-if="waiting">Send again in <bc-countdown :duration="30" mode="text" @finish="waiting = false" /></template>
      <template v-else>Send again</template>
    </bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      // three days from now
      launch: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      waiting: true
    }
  }
}
</script>
```
