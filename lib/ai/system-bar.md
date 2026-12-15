# System Bar (`bc-system-bar`)

Docs: https://bcq-ui.brandcompete.com/ui/system-bar/

The `system-bar` [component](https://bcq-ui.brandcompete.com/ui/) draws the chrome of a window or a phone for mockups, screenshots and prototypes: the macOS window bar with its traffic lights, a Windows title bar with the caption buttons, or an iOS or Android status bar with the time, signal, Wi-Fi and battery. It is made of CSS and icons, follows the app's light or dark theme or keeps its own, and takes a UI color. The `left`, `right` and default slots add content, and with `buttons-interactive` the window buttons emit `close`, `minimize` and `maximize`.

## `<bc-system-bar>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `battery` | Number |  | 100 | The battery level in percent (`ios`, `android`); `null` hides the battery. Levels of 20 or less are red unless `charging` |
| `buttons` | Boolean |  | true | Shows the window buttons: the traffic lights on `macos`, minimize/maximize/close on `windows` |
| `buttons-interactive` | Boolean |  | false | Renders the window buttons as real buttons, named for screen readers through `labels`, which emit `close`, `minimize` and `maximize`; otherwise they are decorative |
| `charging` | Boolean |  | false | Shows the battery as charging |
| `color` | String |  | undefined | A UI color for the bar's background, e.g. `primary`, with `variant`; without it the bar has the platform's own colors |
| `height` | Number\|String |  | undefined | The bar's height: a number in pixels or a CSS length; without it each platform has its own |
| `labels` | Object |  | {} | Screen reader names of the interactive window buttons, merged over the defaults: `{ close: 'Close', minimize: 'Minimize', maximize: 'Maximize', restore: 'Restore' }` |
| `locale` | String |  | undefined | The locale of the current time; defaults to the browser's |
| `maximized` | Boolean |  | false | The window is maximized: the `windows` maximize button shows the restore icon, and the maximize buttons are named with the `restore` label |
| `platform` | String |  | macos | The bar's look: `macos` (window bar with traffic lights), `windows` (title bar), `ios` or `android` (status bars with the time, signal, Wi-Fi and battery) |
| `signal` | Number |  | 4 | The mobile signal strength, 0 to 4 bars (`ios`, `android`); `null` hides it |
| `theme` | String |  | auto | `auto` follows the app's light or dark theme, `light` and `dark` keep the bar in that style |
| `time` | String |  | undefined | The time shown on `ios` and `android`, e.g. `9:41`; without it the current time, kept up to date |
| `title` | String |  | undefined | The window title: centered on `macos`, on the left on `windows` |
| `variant` | String |  | solid | The variant of `color` |
| `wifi` | Boolean |  | true | Shows the Wi-Fi indicator (`ios`, `android`) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `close` | MouseEvent | Emitted when the close button is clicked (`buttons-interactive`) |
| `minimize` | MouseEvent | Emitted when the minimize button is clicked (`buttons-interactive`) |
| `maximize` | MouseEvent | Emitted when the maximize (or restore) button is clicked (`buttons-interactive`) |

### Slots

| Slot | Description |
| --- | --- |
| `default` | Replaces the title: the middle of the bar (on `windows` the title's place on the left), e.g. a camera cutout on the phones |
| `left` | Content at the start of the bar, after the traffic lights or the time |
| `right` | Content at the end of the bar, before the status indicators or the window buttons |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <div v-if="open" :style="{ maxWidth: maximized ? '100%' : '480px', overflow: 'hidden', borderRadius: '10px', boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)' }">
      <bc-system-bar
        platform="macos"
        title="Untitled"
        buttons-interactive
        :maximized="maximized"
        @close="open = false"
        @minimize="minimized = !minimized"
        @maximize="maximized = !maximized" />
      <p v-show="!minimized" :class="['p-4']">Try the traffic lights.</p>
    </div>
    <bc-btn v-else @click="open = true">Reopen the window</bc-btn>
    <bc-system-bar platform="windows" title="notes.txt — Editor" :class="['mt-4']" />
    <bc-system-bar platform="ios" time="9:41" :battery="15" :class="['mt-4']" />
    <bc-system-bar platform="android" color="primary" :signal="2" charging :battery="64" :class="['mt-4']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      open: true,
      minimized: false,
      maximized: false
    }
  }
}
</script>
```
