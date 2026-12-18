# Dialog Box (`bc-dialog-box`)

Docs: https://bcq-ui.brandcompete.com/ui/dialog-box/

The `dialog-box` component informs users about a specific task and may contain critical information, require decisions, or involve multiple tasks. Use dialogs sparingly because they are considered obtrusive UI. Built on top of our [card](https://bcq-ui.brandcompete.com/ui/card/), [icon](https://bcq-ui.brandcompete.com/ui/icon/) and [divider](https://bcq-ui.brandcompete.com/ui/divider/) components and using the [v-scroll-lock](https://bcq-ui.brandcompete.com/directives/scroll-lock/) directive internally, so the page doesn't scroll while it is open.

Show and hide it with `v-model:visible`. The user can close it with the close icon in the title bar (`dismiss-button`), by double-clicking the title bar `icon`, or, if `persistent` is `false`, by clicking the backdrop. With the default `persistent` set to `true`, a click on the backdrop only gives a short "bounce" feedback. It also closes on route changes. If you hide the title bar or the close icon while it is persistent, put your own close button in the content.

By default the dialog box is `modal`: a semi-transparent, blurred backdrop covers the page and blocks clicks on it. Set `modal` to `false` to keep the page behind usable, or `modal-inert` to make the backdrop transparent while still blocking clicks. `full-screen` makes it cover the whole viewport, with a scrollable content area below the title bar.

## `<bc-dialog-box>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:visible` | Boolean |  | false | Dialog box visibility. Set to `false` by the component itself when the user dismisses it |
| `backdrop-blur` | Boolean |  | true | Blur the page behind the dialog box |
| `content-height` | String |  | undefined | Height of the content area, e.g. `'300px'`. Ignored in `full-screen` mode, where the content fills the space below the title bar |
| `content-overflow` | String |  | undefined | CSS `overflow` of the content area; scrolling (`'auto'`) when not set, so content taller than the screen scrolls below the title bar (the dialog box is at most the screen's height minus 32px). Always `'auto'` in `full-screen` mode |
| `content-padding` | Array |  | ['p-1'] | An array of CSS padding classes for the content area, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `dismiss-button` | Boolean |  | true | Show a close icon at the right end of the title bar |
| `dismiss-on-route-change` | Boolean |  | true | Close the dialog box when the route path changes |
| `elevation` | String |  | '3xl' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes. Ignored in `full-screen` mode |
| `full-screen` | Boolean |  | false | Cover the whole viewport, without a backdrop, shadow or rounded corners |
| `icon` | String |  | undefined | Optional [icon](https://bcq-ui.brandcompete.com/ui/icon/) at the left end of the title bar. Double-clicking it closes the dialog box |
| `icon-provider` | String |  | undefined | [Icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider` of the title bar icons. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `labels` | Object |  | {} | Texts for screen readers and tooltips, merged over the defaults (so a partial object works, e.g. for translations): `{ dismiss: 'Close' }`, the name of the dismiss button |
| `max-width` | String |  | '60%' | CSS `max-width` of the dialog box. Ignored in `full-screen` mode |
| `min-width` | String |  | '480px' | CSS `min-width` of the dialog box, at most the screen's width minus 32px. Ignored in `full-screen` mode |
| `modal` | Boolean |  | true | Show a backdrop that covers the page and blocks clicks on it. With `false` the page behind stays usable. A modal dialog box takes the focus on opening, keeps Tab inside and returns the focus on closing |
| `modal-inert` | Boolean |  | false | Make the backdrop transparent (no color, no blur), while it still blocks clicks on the page |
| `persistent` | Boolean |  | true | Keep the dialog box open when the backdrop is clicked. With `false` a click on the backdrop and the Escape key close it (Escape also closes it when the title bar has a dismiss button) |
| `roundness` | String |  | 'xl' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/). Ignored in `full-screen` mode |
| `title` | String\|Number |  | undefined | Title bar text, truncated if it doesn't fit |
| `title-bar` | Boolean |  | true | Show the title bar (`icon`, `title` and `dismiss-button`) |
| `title-color` | String |  | 'primary' | Title bar background. One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `title-divider` | Boolean |  | true | Show a [divider](https://bcq-ui.brandcompete.com/ui/divider/) below the title bar |
| `title-font-size` | String |  | undefined | Title bar font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `title-font-weight` | String |  | undefined | Title bar font weight. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-weight treatments |
| `z-index` | Number |  | 1000 | Component CSS `z-index` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:visible` | Boolean | Emitted with `false` when the user closes the dialog box (close icon, double-click on the title bar icon, a click on the backdrop if not `persistent`) or the route changes |
| `bc-dropdown-hide` | Event | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), emitted: on clicks in the body, with the click, so the open [dropdowns](https://bcq-ui.brandcompete.com/forms/dropdown/) it isn't in close |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The dialog box content |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-btn color="danger" icon-left="delete-outline" @click="confirmVisible = true">Delete project</bc-btn>
      <bc-btn variant="soft" icon-left="information-outline" @click="infoVisible = true">What's new</bc-btn>
    </bc-container>
    <p :class="['mt-4', 'opacity-70']">{{ status }}</p>
    <!-- persistent (default): only the buttons or the close icon dismiss it -->
    <bc-dialog-box v-model:visible="confirmVisible" title="Delete project?" icon="alert-outline" title-color="danger" min-width="360px" max-width="480px" :content-padding="['p-4']">
      <p :class="['mb-4']">"Website relaunch" and its 128 files will be deleted permanently. This can't be undone.</p>
      <bc-container :class="['flex', 'justify-content-end', 'gap-2']">
        <bc-btn variant="ghost" @click="confirmVisible = false">Cancel</bc-btn>
        <bc-btn color="danger" @click="remove">Delete</bc-btn>
      </bc-container>
    </bc-dialog-box>
    <!-- not persistent: a click on the backdrop closes it too -->
    <bc-dialog-box v-model:visible="infoVisible" title="What's new in 2.4" icon="gift-outline" title-color="info" :persistent="false" :title-divider="false" content-height="10rem" content-overflow="auto" :content-padding="['p-4']">
      <bc-container v-for="note in releaseNotes" :key="note" :class="['flex', 'align-items-center', 'gap-2', 'mb-2']">
        <bc-icon name="check-circle-outline" />
        {{ note }}
      </bc-container>
    </bc-dialog-box>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      confirmVisible: false,
      infoVisible: false,
      status: 'Project: Website relaunch',
      releaseNotes: [
        'Dark mode for the whole dashboard',
        'Faster search across all projects',
        'Export reports as CSV or PDF',
        'Keyboard shortcuts for common actions',
        'New integrations: Slack and Microsoft Teams'
      ]
    }
  },
  methods: {
    remove () {
      this.confirmVisible = false
      this.status = 'Project deleted.'
    }
  }
}
</script>
```
