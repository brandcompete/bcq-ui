# Messages and Dialogs (`$bcq`, `bc-confirm-dialog`)

Docs: https://bcq-ui.brandcompete.com/api/messages-and-dialogs/

`this.$bcq` shows the app-wide components in one line: `snackbar('Saved')`, `notify({ title, text })`, `loading(true)`, `confetti()`, and the Promise-based `await alert('Saved')`, `await confirm('Delete this file?')` and `await prompt({ title: 'Rename', value })`, which replace a hand-written dialog for every yes/no question or single value. It is a layer over the [event bus](https://bcq-ui.brandcompete.com/api/event-bus/), so it needs the components on the page once, usually in `App.vue`: the [snackbar](https://bcq-ui.brandcompete.com/ui/snackbar/), [notification](https://bcq-ui.brandcompete.com/ui/notification/), a [loading overlay](https://bcq-ui.brandcompete.com/ui/loading-overlay/) with `event-bus`, [``](https://bcq-ui.brandcompete.com/ui/particles/), and ``, which answers the calls one at a time, in its own look or, with `appearance="macos"`, a macOS alert with a big icon for each kind of call. In ``, `useBcq()` returns the same object.

## `$bcq`

### Methods

| Method | Returns | Description |
| --- | --- | --- |
| `snackbar(message, options)` | undefined | Shows the message in the [snackbar](https://bcq-ui.brandcompete.com/ui/snackbar/); `options`: `{ autoCloseDelay, color, variant }` (without `autoCloseDelay` it stays until dismissed) |
| `notify(notification)` | undefined | Adds a [notification](https://bcq-ui.brandcompete.com/ui/notification/): `{ title, text, icon, dismissible, autoCloseDelay, color, variant, click }`, or a string as its text |
| `loading(visible, options)` | undefined | `loading()` / `loading(true, { message })` shows the [loading overlay](https://bcq-ui.brandcompete.com/ui/loading-overlay/) that has `event-bus`, `loading(false)` hides it. Counted: every show needs its hide |
| `confetti(options)` | undefined | Pops confetti over the window with the app's [bc-confetti](https://bcq-ui.brandcompete.com/ui/particles/): `options` `{ source, colors, count, spread }`, `source` an element, a selector, a pointer event (e.g. `confetti({ source: $event })` in a click handler) or a viewport point `{ x, y }`; without one, the window's center. Nothing under reduced motion |
| `alert(options)` | Promise | Opens the confirm dialog with one button: resolves once it is closed (OK, Escape, the close button, a route change). `options`: `{ title, message, icon, confirmLabel, color, appearance }`, or a string as the message |
| `confirm(options)` | Promise | Opens the confirm dialog: `true` when confirmed, `false` when cancelled (Cancel, Escape, the close button, a route change). `options`: those of `alert()` plus `cancelLabel`, or a string as the message |
| `prompt(options)` | Promise | Opens the confirm dialog with a [text field](https://bcq-ui.brandcompete.com/forms/text-field/): its text when confirmed, `null` when cancelled. `options`: those of `confirm()` plus `{ value, label, placeholder, hint, inputType, rules, maxLength }`; `rules` are checked before it closes |
| `isDarkTheme()` | Boolean | Whether the app's [bc-app](https://bcq-ui.brandcompete.com/content/app/) shows the dark theme (its `dark` prop), `false` without a `bc-app`. Reactive, so templates follow the theme: `$bcq.isDarkTheme() ? 'white' : 'black'` |
| `createBcqApi(app)` | Object | A named export of the library: `$bcq` for an app without `app.use(BcqUi)`, e.g. `app.config.globalProperties.$bcq = createBcqApi(app)` |

## `<bc-confirm-dialog>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `appearance` | String |  | 'default' | `'default'`: a title bar (when the call has a `title`) and the buttons on the right. `'macos'`: the macOS alert look, a narrow translucent panel with the type's big icon (see `icons`), the title in bold and the message centered below it, and equally wide buttons (stacked when a label is long); `max-width`/`min-width` don't apply. A call's own `appearance` option wins |
| `color` | String |  | 'primary' | The title bar and confirm button color (and the big icon's with `appearance="macos"`), unless a call has its own. One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider` of the calls' `icon` and of `icons` |
| `icons` | Object |  | {} | The big icon of each call type with `appearance="macos"`, merged over the defaults: `{ alert: 'alert-circle-outline', confirm: 'help-circle-outline', prompt: 'pencil-circle-outline' }`. A call's `icon` wins, `icon: false` shows none |
| `labels` | Object |  | {} | Texts, merged over the defaults (so a partial object works, e.g. for translations): `{ confirm: 'OK', cancel: 'Cancel', alertTitle: 'Alert', confirmTitle: 'Confirm', promptTitle: 'Enter a value' }`; the titles name a dialog for screen readers when a call has no `title` |
| `max-width` | String |  | '480px' | CSS `max-width` of the dialog |
| `min-width` | String |  | '320px' | CSS `min-width` of the dialog, at most the screen's width |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `answer` | Object | A call was answered: `{ type, value }`, `type` being `'alert'`, `'confirm'` or `'prompt'` |
| `bc-confirm-dialog:open` | Object | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), listened to: `{ type, resolve, ...options }` from `$bcq.alert()`/`confirm()`/`prompt()`; calls while a dialog is open wait their turn |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- the components $bcq talks to; usually rendered once in App.vue -->
    <bc-snackbar />
    <bc-notification />
    <bc-loading-overlay event-bus />
    <bc-confirm-dialog appearance="macos" />
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-btn @click="save">Save</bc-btn>
      <bc-btn variant="soft" color="danger" @click="remove">Delete</bc-btn>
      <bc-btn variant="outline" @click="rename">Rename</bc-btn>
      <bc-btn variant="ghost" @click="share">Share</bc-btn>
    </bc-container>
    <p>File: {{ name }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      name: 'Quarterly report'
    }
  },
  methods: {
    // a pretend request: the loading overlay, then a snackbar
    save () {
      this.$bcq.loading(true, { message: 'Saving...' })
      setTimeout(() => {
        this.$bcq.loading(false)
        this.$bcq.snackbar('Saved', { color: 'success', autoCloseDelay: 3000 })
      }, 1000)
    },
    remove () {
      this.$bcq.confirm({ title: 'Delete the file?', message: 'This can\'t be undone.', confirmLabel: 'Delete', color: 'danger' }).then(confirmed => {
        if (confirmed) {
          this.$bcq.notify({ title: 'Deleted', text: `${this.name} is gone`, icon: 'delete-outline', dismissible: true, autoCloseDelay: 4000 })
        }
      })
    },
    // an alert has one button; its Promise resolves once it is closed
    share () {
      this.$bcq.alert({ title: 'Read only', message: 'This file is shared with you to view.' })
    },
    rename () {
      this.$bcq.prompt({ title: 'Rename', label: 'Name', value: this.name, rules: ['required'] }).then(name => {
        if (name !== null) {
          this.name = name
        }
      })
    }
  }
}
</script>
```
