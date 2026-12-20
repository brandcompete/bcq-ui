# Status Dot (`bc-status-dot`)

Docs: https://bcq-ui.brandcompete.com/ui/status-dot/

The `status-dot` [component](https://bcq-ui.brandcompete.com/ui/) is a small dot for presence or health: online, away, busy and offline, each with its own color and shape (busy has a bar, offline is hollow), or statuses of your own with any color and label. It can pulse, show its label as text, and sit in the corner of an [avatar](https://bcq-ui.brandcompete.com/ui/avatar/) with the avatar's `status` prop, also inside an [avatar group](https://bcq-ui.brandcompete.com/ui/avatar-group/). Screen readers hear the label.

## `<bc-status-dot>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | String |  | undefined | A [UI color](https://bcq-ui.brandcompete.com/content/colors/) name or any CSS color, instead of the status's own (online success, away caution, busy danger, offline secondary) |
| `font-size` | String |  | 'sm' | The visible text's size (with `show-label` or the slot), one of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font sizes |
| `label` | String |  | undefined | What screen readers hear and the visible text shows; without it, the status's text from `labels`, else the status's name |
| `labels` | Object |  | {} | The built-in statuses' texts, merged over `{ online: 'Online', away: 'Away', busy: 'Busy', offline: 'Offline' }`, e.g. for translations |
| `pulse` | Boolean |  | false | A ring spreading out from the dot, e.g. for a live or a failing state; off under reduced motion |
| `ring` | Boolean |  | false | A gap around the dot in the background color (the page's, on a [card](https://bcq-ui.brandcompete.com/ui/card/) the card's), for a dot over an avatar or an image |
| `ring-color` | String |  | undefined | The ring's color, when the dot is on another background |
| `show-label` | Boolean |  | false | Shows the label next to the dot |
| `size` | String |  | 'sm' | `xs` (6px), `sm` (8px), `md` (10px), `lg` (12px), `xl` (16px) or any CSS length |
| `status` | String |  | 'online' | `online`, `away`, `busy` (a bar across), `offline` (hollow), or a name of your own, given a `color` and a `label`; the shapes don't rely on the colors alone |
| `tooltip` | Boolean |  | true | Shows the label as the dot's `title` when there is no visible text |

### Slots

| Slot | Description |
| --- | --- |
| `default` | A visible text instead of the label (the dot is then decorative: screen readers read the text) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <div :class="['flex', 'flex-wrap', 'mb-4']" :style="{ gap: '24px' }">
      <bc-status-dot v-for="item in statuses" :key="item" :status="item" show-label />
    </div>
    <!-- a status of your own: a color and a label -->
    <bc-status-dot status="degraded" color="caution" label="Degraded performance" pulse show-label :class="['mb-4']" />
    <!-- on avatars, also in a group -->
    <bc-avatar-group>
      <bc-avatar status="online" :status-props="{ pulse: true }">A</bc-avatar>
      <bc-avatar status="away">G</bc-avatar>
      <bc-avatar status="busy">L</bc-avatar>
      <bc-avatar status="offline">M</bc-avatar>
    </bc-avatar-group>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      statuses: ['online', 'away', 'busy', 'offline']
    }
  }
}
</script>
```
