# Event Bus (`$emitter`)

Docs: https://bcq-ui.brandcompete.com/api/event-bus/

The event bus, `this.$emitter`, drives the library's app-wide components: you show a [snackbar](https://bcq-ui.brandcompete.com/ui/snackbar/), a [notification](https://bcq-ui.brandcompete.com/ui/notification/), a [tooltip](https://bcq-ui.brandcompete.com/ui/tooltip/) or a [context menu](https://bcq-ui.brandcompete.com/ui/context-menu/) by emitting an event, and dropdowns or split buttons tell each other to close over it. `app.use(BcqUi)` creates it unless your app has set one. It is yours too: `on`, `off`, `emit` and the `'*'` wildcard. In ``, `useEmitter()` returns it.

Apps that set up a `mitt()` bus before 3.26.0 keep it: it has the same API, so the library uses it.

## `$emitter`

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `bc-snackbar:message` | Object | Shows a message in the [snackbar](https://bcq-ui.brandcompete.com/ui/snackbar/): `{ message, autoCloseDelay, color, variant }` |
| `bc-notification` | Object | Adds a [notification](https://bcq-ui.brandcompete.com/ui/notification/): `{ title, text, icon, dismissible, autoCloseDelay, color, variant, click }` |
| `bc-tooltip:show` | Object | Shows the [tooltip](https://bcq-ui.brandcompete.com/ui/tooltip/) at an element: `{ target, content }`, plus any of its props to override (`color`, `variant`, `placement`, `size`, `roundness`, `width`, `zIndex`, `dismissible`) |
| `bc-tooltip:hide` | undefined | Hides the tooltip; also emitted by a [dropdown](https://bcq-ui.brandcompete.com/forms/dropdown/) opening or closing |
| `bc-context-menu:show` | Object | Opens the [context menu](https://bcq-ui.brandcompete.com/ui/context-menu/) at the pointer: `{ $event, items, leftIcons, rightIcons, width }`. A clicked item emits its own `event.name` with `{ item, $event }` |
| `bc-ajax-bar:start` | undefined | A request started: the [ajax bar](https://bcq-ui.brandcompete.com/ui/ajax-bar/) counts it and shows (unless its `event-bus` prop is `false`) |
| `bc-ajax-bar:stop` | undefined | A request finished: after the last one the ajax bar completes |
| `bc-loading-overlay:show` | Object | Shows the [loading overlay](https://bcq-ui.brandcompete.com/ui/loading-overlay/) that has `event-bus`, with an optional `{ message }`; counted, every show needs its hide. Sent by [$bcq.loading()](https://bcq-ui.brandcompete.com/api/messages-and-dialogs/) |
| `bc-loading-overlay:hide` | undefined | Hides the loading overlay after the last show |
| `bc-confetti:burst` | Object | Pops confetti from the app's [<bc-confetti>](https://bcq-ui.brandcompete.com/ui/particles/): `{ source, colors, count, spread }`, sent by [$bcq.confetti()](https://bcq-ui.brandcompete.com/api/messages-and-dialogs/) |
| `bc-confirm-dialog:open` | Object | Opens the `<bc-confirm-dialog>`: `{ type, resolve, ...options }`, sent by [$bcq.alert()/confirm()/prompt()](https://bcq-ui.brandcompete.com/api/messages-and-dialogs/), which wait for the answer |
| `bc-collapsible:expand-all` | undefined | Opens every [collapsible](https://bcq-ui.brandcompete.com/ui/collapsible/) item |
| `bc-collapsible:collapse-all` | undefined | Closes every collapsible item |
| `bc-collapsible-item:collapse` | Object \| null | Emitted by an item opening in a collapsible without `multiple`: `{ id, collapsible }` closes that collapsible's other items, `null` every item |
| `bc-dropdown-hide` | Event | Closes the open [dropdowns](https://bcq-ui.brandcompete.com/forms/dropdown/) the event's target isn't in; emitted by a [dialog box](https://bcq-ui.brandcompete.com/ui/dialog-box/) on clicks in its body |
| `bc-split-btn:hide` | undefined | Emitted by a [split button](https://bcq-ui.brandcompete.com/ui/split-btn/) opening: the others close |
| `bc-speed-dial:hide` | String | Emitted by a [speed dial](https://bcq-ui.brandcompete.com/ui/speed-dial/) opening, with its id: the others close |
| `bc-media:play` | Object | Emitted by an [audio player](https://bcq-ui.brandcompete.com/ui/audio-player/) or a [video player](https://bcq-ui.brandcompete.com/ui/video-player/) starting to play, with `{ id }`: the other players with `exclusive` pause |

### Methods

| Method | Returns | Description |
| --- | --- | --- |
| `on(type, handler)` | undefined | Calls `handler(data)` on every `emit(type, data)`; with the type `'*'`, on every event as `handler(type, data)` |
| `off(type, handler)` | undefined | Removes the handler (pass the same function); without a handler, every handler of the type |
| `emit(type, data)` | undefined | Calls the type's handlers with `data`, then the `'*'` handlers with `type` and `data`; handlers added or removed meanwhile don't change this call |
| `all` | Map | The handlers by event type, e.g. `this.$emitter.all.clear()` removes every handler |
| `createEmitter()` | Object | A named export of the library (`import { createEmitter } from '@martin.ivanov.brandcompete/bcq-ui'`): a new bus with this API, for an app that sets its own or doesn't call `app.use(BcqUi)` |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- app-wide components listening on the bus; usually rendered once in App.vue -->
    <bc-snackbar />
    <bc-notification />
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-btn @click="showSnackbar">Show a snackbar</bc-btn>
      <bc-btn variant="soft" @click="showNotification">Show a notification</bc-btn>
      <bc-btn variant="outline" @click="save">Emit my-app:saved</bc-btn>
    </bc-container>
    <p :class="['mb-2']">my-app:saved received {{ saved }} {{ saved === 1 ? 'time' : 'times' }}</p>
    <p :class="['text-sm', 'opacity-70', 'mb-1']">Every event, through the '*' wildcard:</p>
    <ul :class="['text-sm', 'm-0']">
      <li v-for="(entry, index) in log" :key="index">{{ entry }}</li>
    </ul>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      saved: 0,
      log: []
    }
  },
  // this.$emitter is the event bus app.use(BcqUi) created
  mounted () {
    this.$emitter.on('my-app:saved', this.onSaved)
    this.$emitter.on('*', this.onAnyEvent)
  },
  beforeUnmount () {
    this.$emitter.off('my-app:saved', this.onSaved)
    this.$emitter.off('*', this.onAnyEvent)
  },
  methods: {
    showSnackbar () {
      this.$emitter.emit('bc-snackbar:message', { message: 'Hello from the event bus', color: 'success', autoCloseDelay: 3000 })
    },
    showNotification () {
      this.$emitter.emit('bc-notification', { title: 'Event bus', text: 'Sent with this.$emitter.emit()', icon: 'bell-outline', dismissible: true, autoCloseDelay: 5000 })
    },
    save () {
      this.$emitter.emit('my-app:saved', { id: 42 })
    },
    onSaved () {
      this.saved++
    },
    onAnyEvent (type) {
      this.log = [type, ...this.log].slice(0, 5)
    }
  }
}
</script>
```
