# Layout Component (`bc-layout`)

Docs: https://bcq-ui.brandcompete.com/content/layout/

The `layout` component provides a flexible foundation for building application page structures. Along with the [app](https://bcq-ui.brandcompete.com/content/app/), it organizes the interface into a header, footer, main content area, and optional left and right sidebar slots. The component supports configurable widths, elevation levels, and smooth animations for expanding and collapsing sidebars, which also open and close with touch swipes. Designed for composability and control, it enables developers to quickly assemble responsive and interactive application layouts. This website is built with it: click a slot in the demo below to see where it is on this page.

## `<bc-layout>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `floating-sidebars` | Boolean |  | false | Set sidebars to floating, i.e. cover the content area and making it not clickable via modal overlay. This feature can be used, for example on smaller screens. With server-side rendering, set it after mounting when it depends on the screen width, which a server doesn't know |
| `floating-sidebars-blocker-blur` | Boolean |  | true | Blurred modal overlay modal when `floating-sidebars` is true |
| `footer-height` | Number |  | 42 | Height of the footer slot in pixels |
| `header` | Object |  | { elevation: 'none', zIndex: 800 } | Header slot configuration |
| `header-height` | Number |  | 42 | Height of the header slot in pixels, also the minimum height of the row with the toggle icon in the sidebars, so the icons line up |
| `icons-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `labels` | Object |  | {} | Texts for screen readers, merged over the defaults (so a partial object works, e.g. for translations): `{ sidebarLeft: 'Left sidebar', sidebarRight: 'Right sidebar' }`, the names of the sidebars and of their toggle buttons |
| `main` | Object |  | { maxWidth: '960px', minWidth: '200px' } | Main slot configuration |
| `footer` | Object |  | { elevation: 'none', zIndex: 800 } | Footer slot configuration |
| `sidebars-collapsed-width` | Number |  | 0 | Width of a collapsed sidebar in pixels: a sidebar keeps its width and slides out until this much of it, the edge with its expand icon, is left. With `0` a collapsed sidebar disappears and its expand icon moves into the header, on its side (the header is then rendered even without a `header` slot) |
| `sidebar-left` | Object |  | { width: 260, elevation: 'none', iconOpen: 'menu-close', iconClose: 'menu-open', expanded: true, zIndex: 900, overflow: 'auto' } | Left sidebar slot configuration |
| `swipe-sidebars` | Boolean |  | true | Touch swipes open and close the sidebars, which follow the finger and snap open or closed on release (by how far they are open, or by a quick flick's direction): swiping right closes an open right sidebar, otherwise opens the left one, and the other way round. On touch screens a closed sidebar can also be pulled from an invisible strip at its screen edge, below the header. Swipes starting in form fields, in content that scrolls sideways, in elements with a `data-no-swipe` attribute or at the screen edges (the browser's back gesture) are ignored |
| `sidebar-right` | Object |  | { width: 260, elevation: 'none', iconOpen: 'menu-open', iconClose: 'menu-close', expanded: true, zIndex: 900, overflow: 'auto' } | Right sidebar slot configuration |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `footer` | Footer content |
| `header` | Header content |
| `main` | Main content |
| `sidebar-left` | Left sidebar content |
| `sidebar-left-controls` | Additional controls for the left sidebar |
| `sidebar-right` | Right sidebar content |
| `sidebar-right-controls` | Additional controls for the right sidebar |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `toggleSidebar(sidebar)` | - | Expands or collapses a sidebar: `'sidebarLeft'` or `'sidebarRight'`. Call it through a [template ref](https://vuejs.org/guide/essentials/template-refs.html), e.g. `this.$refs.layout.toggleSidebar('sidebarLeft')` |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- this page is the main slot of the bc-layout in App.vue; in your app, put the header and sidebar content into that layout's slots -->
    <teleport to=".bc-layout-header > .bc-container" defer>
      <span :class="['font-semibold']">Acme Analytics</span>
    </teleport>
    <teleport to=".bc-layout-sidebar-left .bc-layout-sidebar-slot" defer>
      <bc-container v-for="item in menu" :key="item.label" display="flex" :class="['align-items-center', 'gap-2', 'p-2', 'text-sm']">
        <bc-icon :name="item.icon" />{{ item.label }}
      </bc-container>
    </teleport>
    <teleport to=".bc-layout-sidebar-right .bc-layout-sidebar-slot" defer>
      <p :class="['font-semibold', 'text-sm', 'mb-2']">Filters</p>
      <p :class="['text-sm']">Last 30 days, all regions</p>
    </teleport>
    <teleport to=".bc-layout-footer > .bc-container" defer>
      <span :class="['text-xs']">Data refreshed every 15 minutes</span>
    </teleport>
    <bc-heading font-size="lg" :margin="['mb-4']" :divider-margin="['mt-1']">Dashboard</bc-heading>
    <p :class="['text-sm', 'mb-4']">The arrows at the top of the sidebars collapse them; so do these buttons:</p>
    <bc-container display="flex" :class="['gap-2']">
      <bc-btn size="sm" variant="soft" icon-left="dock-left" @click="toggle('sidebarLeft')">Left sidebar: {{ isExpanded('sidebarLeft') ? 'expanded' : 'collapsed' }}</bc-btn>
      <bc-btn size="sm" variant="soft" icon-left="dock-right" @click="toggle('sidebarRight')">Right sidebar: {{ isExpanded('sidebarRight') ? 'expanded' : 'collapsed' }}</bc-btn>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      layout: null,
      menu: [
        { label: 'Overview', icon: 'view-dashboard' },
        { label: 'Reports', icon: 'chart-line' },
        { label: 'Customers', icon: 'account-group' },
        { label: 'Settings', icon: 'cog' }
      ]
    }
  },
  mounted () {
    // the bc-layout instance around this page
    let parent = this.$parent
    while (parent && parent.$options.name !== 'BcLayout') {
      parent = parent.$parent
    }
    this.layout = parent
  },
  methods: {
    isExpanded (sidebar) {
      return this.layout ? this.layout[`${sidebar}Internal`].expanded : true
    },
    toggle (sidebar) {
      this.layout.toggleSidebar(sidebar)
    }
  }
}
</script>
```
