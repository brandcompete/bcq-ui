# Tooltip (`bc-tooltip`)

Docs: https://bcq-ui.brandcompete.com/ui/tooltip/

Rich text tooltip, with support for [color and variant](https://bcq-ui.brandcompete.com/content/colors/), [size](https://bcq-ui.brandcompete.com/content/typography/), placement, manual dismissal and more, shown and hidden through the [event bus](https://bcq-ui.brandcompete.com/api/event-bus/). If you are looking for a simpler, more straightforward, CSS-only solution check our [v-tooltip](https://bcq-ui.brandcompete.com/directives/tooltip/) directive.

## `<bc-tooltip>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `dismissible` | Boolean |  | false | Manually close the tooltip by clicking a close button |
| `dismiss-icon` | String |  | 'close-circle' | Dismiss icon for `dismissible` |
| `color` | String |  | 'secondary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `elevation` | String |  | 'xl' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `icon-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `placement` | String |  | 'top' | Tooltip placement, relative to the target element, one of `'top'`, `'right'`, `'bottom'` and `'left'`. Without room on that side it flips to the opposite one |
| `pointer` | Boolean |  | true | Tooltip pointer |
| `roundness` | String |  | 'sm' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `size` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `width` | String |  | undefined | Component CSS `width` in any suitable unit |
| `z-index` | Number |  | 1300 | CSS `z-index` of the tooltip, a [popover](https://bcq-ui.brandcompete.com/ui/popover/) teleported to `.bc-app`; above dialog boxes, popovers and the command palette by default |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `bc-tooltip:show` | Object | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), listened to: shows the tooltip at an element: `{ target, content }`, plus any of its props to override (`color`, `variant`, `placement`, `size`, `roundness`, `width`, `zIndex`, `dismissible`) |
| `bc-tooltip:hide` | undefined | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), listened to: hides the tooltip; a [dropdown](https://bcq-ui.brandcompete.com/forms/dropdown/) emits it on opening or closing |
| `default` | Default | Default JavaScript events |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- one tooltip for the whole app, usually in App.vue next to the layout -->
    <bc-tooltip />
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-btn v-for="placement in placements" :key="placement" variant="outline" @mouseenter="show($event, { content: `Shown on the ${placement}`, placement })" @mouseleave="hide">{{ placement }}</bc-btn>
    </bc-container>
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-btn icon-left="content-copy" color="success" variant="soft" @mouseenter="show($event, { content: 'Copy the invite link', color: 'success', variant: 'soft' })" @mouseleave="hide">Copy link</bc-btn>
      <!-- content is HTML; a dismissible tooltip stays until it is closed -->
      <bc-btn icon-left="information" color="info" @click="show($event, { content: '<b>Storage</b><br>8.2 GB of 10 GB used', color: 'info', placement: 'right', dismissible: true, width: '200px' })">Click for details</bc-btn>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      placements: ['top', 'right', 'bottom', 'left']
    }
  },
  methods: {
    show ($event, options) {
      this.$emitter.emit('bc-tooltip:show', { target: $event.currentTarget, ...options })
    },
    hide () {
      this.$emitter.emit('bc-tooltip:hide')
    }
  }
}
</script>
```
