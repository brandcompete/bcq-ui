# Split Button (`bc-split-btn`)

Docs: https://bcq-ui.brandcompete.com/ui/split-btn/

Our `split-button` is a Vue component that combines a primary action button with a secondary dropdown trigger. The main button executes a default action immediately, while the adjacent arrow opens a menu with alternative related actions. This pattern helps keep interfaces clean while still exposing multiple options efficiently.

## `<bc-split-btn>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | String | yes | undefined | Default selection |
| `block` | Boolean |  | false | Render as `block` or `inline-block` level element |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `elevation` | String |  | 'sm' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes, for the buttons and the items list |
| `font-weight` | String |  | 'medium' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `icon-collapse` | String |  | 'chevron-up' | Collapse [icon](https://bcq-ui.brandcompete.com/ui/icon/), rendered on the right |
| `icon-expand` | String |  | 'chevron-down' | Expand [icon](https://bcq-ui.brandcompete.com/ui/icon/), rendered on the right |
| `icon-header` | Boolean |  | false | Show header [icon](https://bcq-ui.brandcompete.com/ui/icon/), taken from the `leftIcon` key of the `items` array item |
| `icons-provider` | String |  | 'mdi' | Component [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider`. One of `'mdi'`, `'fa'`, `'google'`, etc. |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `items` | Array |  |  | Items array: `[{ title: String, subTitle: String, disabled: Boolean, inert: Boolean, value: String, iconLeft: String, iconRight: String }]` |
| `items-dropdown-width` | String |  | undefined | Optional CSS `width` of the items list; by default it is as wide as the buttons |
| `items-z-index` | Number |  | 1100 | CSS `z-index` of the items list, a [popover](https://bcq-ui.brandcompete.com/ui/popover/) teleported to `.bc-app` (so containers with `overflow: hidden` don't clip it); above a [dialog box](https://bcq-ui.brandcompete.com/ui/dialog-box/) (1000) by default |
| `roundness` | String |  | 'full' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `size` | String |  | 'sm' | Button font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `toggle-label` | String |  | 'More options' | Accessible name (`aria-label`) of the arrow button and of its items menu |
| `update-label-on-value-update` | Boolean |  | true | Update the button label and icon upon dropdown item selection |
| `uppercase` | Boolean |  | false | Sets the button label to uppercase |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `width` | String |  | undefined | Optional CSS `width` of the component |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | String | The current `v-model:value` |
| `bc-split-btn:hide` | undefined | [Event bus](https://bcq-ui.brandcompete.com/api/event-bus/), emitted and listened to: a split button opening emits it, and the others close |
| `default` | Default | Default JavaScript events |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-4', 'mb-4']">
      <!-- the label follows the picked item -->
      <bc-split-btn v-model:value="exportFormat" :items="exportItems" icon-header />
      <!-- the label stays on the first item, the picked one is the action -->
      <bc-split-btn value="merge" :items="mergeItems" :update-label-on-value-update="false" color="success" variant="soft" items-dropdown-width="280px" @update:value="merge" />
      <bc-split-btn v-model:value="exportFormat" :items="exportItems" variant="outline" roundness="sm" disabled />
    </bc-container>
    <p :class="['opacity-70']">Export format: {{ exportFormat }}</p>
    <p :class="['opacity-70']">Last action: {{ lastAction || '-' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      exportFormat: 'pdf',
      lastAction: null,
      exportItems: [
        { title: 'Export as PDF', value: 'pdf', iconLeft: 'file-pdf-box' },
        { title: 'Export as Excel', value: 'xlsx', iconLeft: 'file-excel-box' },
        { title: 'Export as CSV', value: 'csv', iconLeft: 'file-delimited' },
        { title: 'Export as Word', value: 'docx', iconLeft: 'file-word-box', disabled: true }
      ],
      mergeItems: [
        { title: 'Merge', subTitle: 'Keep every commit', value: 'merge' },
        { title: 'Squash and merge', subTitle: 'One commit on the base branch', value: 'squash' },
        { title: 'Rebase and merge', subTitle: 'Replay the commits', value: 'rebase' }
      ]
    }
  },
  methods: {
    merge (value) {
      const item = this.mergeItems.find(entry => entry.value === value)
      this.lastAction = `${item.title} at ${new Date().toLocaleTimeString()}`
    }
  }
}
</script>
```
