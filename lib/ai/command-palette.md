# Command Palette (`bc-command-palette`)

Docs: https://bcq-ui.brandcompete.com/ui/command-palette/

The `command-palette` component is a ⌘ K / Ctrl K search dialog for jumping to pages or running actions from the keyboard. Pass it a flat list of `items` (label, icon, group, keywords, description, shortcut) and handle the `select` event; it filters while typing (accents and case ignored, matches highlighted, optionally fuzzy), groups the results, and handles the arrow keys, Enter and Escape. The `shortcut` opens it from anywhere on the page, and the `item`, `empty` and `footer` slots customize it. Try the demo: it searches this site.

## `<bc-command-palette>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:query` | String |  | '' | The search text; cleared when the palette closes |
| `v-model:visible` | Boolean |  | false | Whether the palette is open. The palette also opens and closes itself (shortcut, Escape, outside click, selecting), so it works without `v-model` |
| `backdrop-blur` | Boolean |  | true | Blurs the page behind the palette |
| `close-on-select` | Boolean |  | true | Closes the palette after an item is selected |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/), for the active item |
| `elevation` | String |  | '3xl' | Shadow of the panel |
| `fuzzy-search` | Boolean |  | false | Also matches the typed characters in order (e.g. `dtp` finds *Date Picker*). Without it, every typed word must appear in the label, keywords, group or description |
| `hints` | Boolean |  | true | Shows the keyboard hints (↑ ↓, ↵, Esc) at the bottom; replaced by the `footer` slot |
| `icon` | String |  | 'magnify' | Icon of the search field |
| `icon-provider` | String |  | 'mdi' | Icon provider of the search field and the items' icons |
| `items` | Array |  | [] | The items: `[{ label, value, icon, group, keywords, description, shortcut, disabled }]`. Only `label` is required. Items with the same `group` are listed under it; `keywords` (an array or string) are searched but not shown; `shortcut` (e.g. `'mod+shift+p'`) is only displayed, as keys |
| `labels` | Object |  | {} | Texts for screen readers and the hints, merged over `{ dialog: 'Command palette', results: 'Results', navigate: 'to navigate', select: 'to select', close: 'to close' }` |
| `max-height` | String |  | 'min(26em, 60vh)' | Maximum height of the results; longer lists scroll |
| `max-results` | Number |  | undefined | Shows at most this many results, the best first |
| `no-results-text` | String |  | 'No results' | Shown when nothing matches; replaced by the `empty` slot |
| `placeholder` | String |  | 'Type a command or search…' | Placeholder of the search field |
| `roundness` | String |  | 'xl' | Border radius of the panel |
| `shortcut` | String |  | 'mod+k' | The keys that open and close the palette from anywhere on the page: modifiers (`mod`, which is ⌘ on macOS and Ctrl elsewhere, `ctrl`, `meta`, `alt`, `shift`) and a key, joined with `+`. `null` turns it off |
| `size` | String |  | 'md' | Font size of the palette |
| `teleport-to` | String\|Boolean |  | '.bc-app' | Where the palette is rendered (a CSS selector), so no parent can clip it; `false` renders it in place |
| `top` | String |  | '12vh' | Distance of the panel from the top of the viewport. The panel isn't centered vertically, so the search field stays put while the results change |
| `variant` | String |  | 'soft' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants, for the active item |
| `width` | String |  | '640px' | Width of the panel, at most the viewport's width minus a margin |
| `z-index` | Number |  | 1200 | z-index of the palette |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `select` | Object | Emitted when an item is selected (click or Enter), with the item |
| `update:query` | String | Emitted on updating the `v-model:query` |
| `update:visible` | Boolean | Emitted on updating the `v-model:visible` |

### Slots

| Slot | Description |
| --- | --- |
| `empty` | Shown when nothing matches, instead of `no-results-text`. Slot props: `{ query }` |
| `footer` | Replaces the keyboard hints at the bottom. Slot props: `{ close, query }` |
| `item` | Custom content of an item. Slot props: `{ item, active, segments }`; `segments` is the label split into `{ text, match }` parts, to highlight the matched characters |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `open()` | - | Opens the palette. Call the methods through a [template ref](https://vuejs.org/guide/essentials/template-refs.html), e.g. `this.$refs.palette.open()` |
| `close()` | - | Closes the palette |
| `toggle()` | - | Opens or closes the palette |
| `focus()` | - | Focuses the search field |
| `shortcutKeys(shortcut)` | Array | The keys of a shortcut as shown to the user, e.g. `['⌘', 'K']` on macOS and `['Ctrl', 'K']` elsewhere; the palette's own `shortcut` without an argument. Handy for a button that opens the palette |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-btn variant="soft" icon-left="magnify" @click="visible = true">
      Search commands ({{ shortcutLabel }})
    </bc-btn>
    <!-- mod+k (the default shortcut) is ⌘K on macOS and Ctrl+K elsewhere -->
    <bc-command-palette
      ref="palette"
      v-model:visible="visible"
      v-model:query="query"
      :items="items"
      placeholder="Search pages and actions…"
      width="520px"
      @select="onSelect">
      <template v-slot:empty="{ query }">
        No command matches “{{ query }}”
      </template>
    </bc-command-palette>
    <p :class="['mt-4', 'opacity-70']">Last command: {{ lastCommand || '-' }}</p>
    <p :class="['opacity-70']">Query: {{ query || '-' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      visible: false,
      query: '',
      lastCommand: null,
      shortcutLabel: '',
      items: [
        { label: 'Dashboard', value: 'dashboard', icon: 'view-dashboard-outline', group: 'Pages' },
        { label: 'Invoices', value: 'invoices', icon: 'receipt-text-outline', group: 'Pages', keywords: ['billing', 'payments'] },
        { label: 'Team members', value: 'team', icon: 'account-group-outline', group: 'Pages', description: '12 members' },
        { label: 'New invoice', value: 'new-invoice', icon: 'plus', group: 'Actions', shortcut: 'mod+shift+i' },
        { label: 'Export as CSV', value: 'export', icon: 'download', group: 'Actions', shortcut: 'mod+e' },
        { label: 'Invite member', value: 'invite', icon: 'account-plus-outline', group: 'Actions', description: 'Seat limit reached', disabled: true },
        { label: 'Sign out', value: 'sign-out', icon: 'logout', group: 'Account' }
      ]
    }
  },
  mounted () {
    this.shortcutLabel = this.$refs.palette.shortcutKeys().join('+')
  },
  methods: {
    onSelect (item) {
      this.lastCommand = item.label
    }
  }
}
</script>
```
