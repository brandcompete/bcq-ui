# Context Menu (`bc-context-menu`)

Docs: https://bcq-ui.brandcompete.com/ui/context-menu/

Built on top of three other components - [card](https://bcq-ui.brandcompete.com/ui/card/), [list](https://bcq-ui.brandcompete.com/ui/list/) and [container](https://bcq-ui.brandcompete.com/content/container/), our context menu can be seamlessly integrated with any other [component](https://bcq-ui.brandcompete.com/ui/) or [HTMLElement](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement) and called via [@contextmenu](https://developer.mozilla.org/en-US/docs/Web/API/Element/contextmenu_event), [@click](https://developer.mozilla.org/en-US/docs/Web/API/Element/click_event) or any other suitable event, opened through the [event bus](https://bcq-ui.brandcompete.com/api/event-bus/).

Right-click on the [images](https://bcq-ui.brandcompete.com/ui/lazy-image/), [avatars](https://bcq-ui.brandcompete.com/ui/avatar/) and [flags](https://bcq-ui.brandcompete.com/ui/flag/) below to view context menus with different setting, icons, etc.

## `<bc-context-menu>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `elevation` | String |  | 'xl' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `font-size-sub-title` | String |  | 'xs' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `font-weight-sub-title` | String |  | 'normal' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `font-size-title` | String |  | 'sm' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `font-weight-title` | String |  | 'normal' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `icons-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `roundness` | String |  | 'xl' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `z-index` | Number |  | 2000 | CSS `z-index` of the menu, a [popover](https://bcq-ui.brandcompete.com/ui/popover/) teleported to `.bc-app` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `bc-context-menu:show` | Object | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), listened to: opens the menu at the pointer: `{ $event, items, leftIcons, rightIcons, width }`; a clicked item emits its own `event.name` on the bus with `{ item, $event }` |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- one instance per app (usually in App.vue), opened through the event bus -->
    <bc-context-menu />
    <p :class="['mb-2', 'opacity-70']">Right-click a file:</p>
    <bc-list hoverable divider :class="['mb-4']">
      <bc-list-item v-for="file in files" :key="file.name" @contextmenu="openMenu($event, file)">
        <bc-list-item-icon>
          <bc-icon :name="file.icon" />
        </bc-list-item-icon>
        <bc-list-item-content>
          <bc-list-item-content-title>{{ file.name }}</bc-list-item-content-title>
          <bc-list-item-content-sub-title>{{ file.size }}</bc-list-item-content-sub-title>
        </bc-list-item-content>
      </bc-list-item>
    </bc-list>
    <bc-btn variant="soft" icon-right="chevron-down" @click="openMenu($event, null)">New</bc-btn>
    <p :class="['mt-4', 'opacity-70']">Last action: {{ lastAction || '-' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      lastAction: null,
      files: [
        { name: 'Quarterly report.pdf', size: '2.4 MB', icon: 'file-pdf-box' },
        { name: 'Team photo.jpg', size: '5.1 MB', icon: 'file-image-outline' },
        { name: 'Budget 2027.xlsx', size: '840 KB', icon: 'file-excel-outline' }
      ]
    }
  },
  mounted () {
    this.$emitter.on('file-menu:select', this.onSelect)
  },
  beforeUnmount () {
    this.$emitter.off('file-menu:select', this.onSelect)
  },
  methods: {
    openMenu ($event, file) {
      $event.preventDefault()
      const items = file
        ? [
            { title: 'Open', iconLeft: 'open-in-new', action: 'open' },
            { title: 'Rename', iconLeft: 'pencil-outline', action: 'rename' },
            { title: 'Download', subTitle: file.size, iconLeft: 'download', action: 'download' },
            { title: 'Delete', iconLeft: 'delete-outline', action: 'delete' }
          ]
        : [
            { title: 'Folder', iconLeft: 'folder-plus-outline', action: 'new folder' },
            { title: 'Document', iconLeft: 'file-document-plus-outline', action: 'new document' },
            { title: 'Upload', subTitle: 'Coming soon', iconLeft: 'upload', action: 'upload', disabled: true }
          ]
      this.$emitter.emit('bc-context-menu:show', {
        $event,
        leftIcons: true,
        // every item emits its event.name on the event bus when clicked
        items: items.map(item => ({ ...item, event: { name: 'file-menu:select', data: { file } } }))
      })
    },
    onSelect ({ item }) {
      const file = item.event.data.file
      this.lastAction = file ? `${item.action} "${file.name}"` : item.action
    }
  }
}
</script>
```
