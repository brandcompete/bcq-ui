# Swipeable List (`bc-swipeable-list`, `bc-swipeable-list-item`)

Docs: https://bcq-ui.brandcompete.com/ui/swipeable-list/

The `swipeable-list` [component](https://bcq-ui.brandcompete.com/ui/) is a [list](https://bcq-ui.brandcompete.com/ui/list/) whose items move aside when swiped left or right, each direction with its own event and its own actions: one or several, with a color, icon, label and variant. It works with touch, the mouse, a trackpad and the keyboard, and a full swipe can run the outermost action at once. The items take everything a `list-item` does (icons, titles, links), and the sidebars of the [layout](https://bcq-ui.brandcompete.com/content/layout/) stay put while an item is swiped.

## `<bc-swipeable-list>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `clickable` | Boolean |  | false | Apply `cursor-pointer` class to the root element |
| `close-on-action` | Boolean |  | true | Hides an item's actions once one was clicked |
| `disabled` | Boolean |  | false | Sets the component to disabled: no item can be swiped |
| `divider` | Boolean |  | false | Render divider between list items |
| `elevation` | String |  | 'none' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `full-swipe` | Boolean |  | false | Swiping an item over more than 60% of its width runs the outermost action on release. The item then slides out, and comes back unless your `action` listener removes it. Not with a trackpad, whose momentum would run it by accident |
| `hoverable` | Boolean |  | false | Apply CSS hover classes to the list items |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `max-height` | String |  | undefined | Apply CSS `max-height` and `overflow: auto` to the root element |
| `mouse-drag` | Boolean |  | true | Swiping with the mouse; `false` leaves it to touch, pens, trackpads and the keyboard |
| `swipe-left` | Object\|Array |  | null | The action(s) shown by swiping an item to the left, at its right side: `{ label, icon, color, variant, disabled, title, iconProvider }`, plus any keys of your own (e.g. a `name`), or an array of them, the outermost first. `color` is one of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) (default `'primary'`), `variant` `'solid'` (default), `'soft'`, `'outline'` or `'ghost'`; an action without a label needs a `title`, its name for screen readers |
| `swipe-right` | Object\|Array |  | null | The action(s) shown by swiping an item to the right, at its left side; like `swipe-left` |
| `trackpad-swipe` | Boolean |  | true | Swiping with two fingers on a trackpad (or `Shift` and the mouse wheel) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `action` | Object | Emitted when an action of any item is clicked or run by a full swipe: `{ value, direction, action, full }`, with the item's `value`, the action object and `full` for a full swipe |
| `swipe-left` | Object | Emitted when an item was swiped to the left far enough to show its actions: `{ value, direction, full }`. Not for actions shown with the keyboard, `opened` or `open()` |
| `swipe-right` | Object | The same for a swipe to the right |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The items: `<bc-swipeable-list-item>`s with a `key`. Plain `<bc-list-item>`s work too, without swiping |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `close()` | undefined | Hides the actions of the opened item (one at a time is open) |

## `<bc-swipeable-list-item>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:opened` | String |  | '' | The direction whose actions are shown: `'left'`, `'right'` or `''`. They hide by swiping back, clicking the item or anything outside of it, `Escape`, or opening another item |
| `disabled` | Boolean |  | false | Sets the item to disabled: it can't be swiped, clicked or focused |
| `href` | String |  | undefined | HTML `href` attribute if the `tag` prop is `'a'` |
| `inert` | Boolean |  | false | Disables the item without a visual clue |
| `swipe-left` | Object\|Array\|Boolean |  | null | The item's own action(s) instead of the list's `swipe-left`; `false` for none |
| `swipe-right` | Object\|Array\|Boolean |  | null | The item's own action(s) instead of the list's `swipe-right`; `false` for none |
| `tag` | String |  | 'div' | HTML tag of the `<bc-list-item>`, e.g. `'a'` or `'router-link'`; other attributes and listeners (`@click`) go to it too |
| `to` | String |  | undefined | Vue `to` prop if the `tag` prop is `'router-link'` |
| `value` | String\|Number\|Object |  | undefined | Identifies the item in the events, e.g. its id or the object itself |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `action` | Object | Emitted when one of the item's actions is clicked or run by a full swipe: `{ value, direction, action, full }` |
| `default` | Default | Default JavaScript events, from the `<bc-list-item>` |
| `swipe-left` | Object | Emitted when the item was swiped to the left far enough to show its actions: `{ value, direction, full }` |
| `swipe-right` | Object | The same for a swipe to the right |
| `update:opened` | String | Emitted on updating the `v-model:opened` |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The content of a [list item](https://bcq-ui.brandcompete.com/ui/list/): `<bc-list-item-icon>`, `<bc-list-item-content>` with its title and sub-title. Slot props: `opened`, `open(direction)` and `close()`, e.g. for a button that shows the actions |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `open(direction)` | undefined | Shows the actions of a swipe to the `'left'` or `'right'` |
| `close()` | undefined | Hides the actions |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- drag an item to the side (touch, mouse or two fingers on a trackpad), or reach its actions with Tab -->
    <bc-swipeable-list
      divider
      full-swipe
      elevation="sm"
      :swipe-right="{ name: 'done', label: 'Done', icon: 'check', color: 'success' }"
      :swipe-left="[
        { name: 'delete', label: 'Delete', icon: 'delete-outline', color: 'danger' },
        { name: 'later', label: 'Later', icon: 'clock-outline', color: 'info', variant: 'soft' }
      ]"
      @swipe-left="log = `Swiped left: ${$event.value.title}`"
      @swipe-right="log = `Swiped right: ${$event.value.title}`"
      @action="onAction">
      <bc-swipeable-list-item v-for="task in tasks" :key="task.id" :value="task" :disabled="task.locked">
        <bc-list-item-icon>
          <bc-icon :name="task.icon" />
        </bc-list-item-icon>
        <bc-list-item-content>
          <bc-list-item-content-title>{{ task.title }}</bc-list-item-content-title>
          <bc-list-item-content-sub-title>{{ task.note }}</bc-list-item-content-sub-title>
        </bc-list-item-content>
      </bc-swipeable-list-item>
    </bc-swipeable-list>
    <p :class="['mt-3', 'text-sm', 'opacity-70']">{{ log }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      log: 'Nothing swiped yet',
      tasks: [
        { id: 1, title: 'Send the offer', note: 'Today', icon: 'email-outline' },
        { id: 2, title: 'Call the printer', note: 'Tomorrow', icon: 'phone-outline' },
        { id: 3, title: 'Sign the contract', note: 'Disabled', icon: 'lock-outline', locked: true },
        { id: 4, title: 'Book the room', note: 'Friday', icon: 'calendar' }
      ]
    }
  },
  methods: {
    onAction ({ value, action }) {
      this.log = `${action.label}: ${value.title}`
      if (action.name === 'later') {
        value.note = 'Next week'
      } else {
        this.tasks = this.tasks.filter(task => task.id !== value.id)
      }
    }
  }
}
</script>
```
