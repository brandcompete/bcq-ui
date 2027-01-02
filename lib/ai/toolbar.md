# Toolbar (`bc-toolbar`, `bc-toolbar-actions`, `bc-toolbar-divider`, `bc-toolbar-icon`, `bc-toolbar-spacer`, `bc-toolbar-title`)

Docs: https://bcq-ui.brandcompete.com/ui/toolbar/

The `toolbar` component is a bar with an icon, a title and actions, for the top of a page, a card or a list. Pass the actions as `items`, and those that don't fit move into a menu; or put your own controls in, with dividers and spacers between them. It can stay in view while its content scrolls, and switch to the number of selected things and what can be done with them, e.g. above a [data table](https://bcq-ui.brandcompete.com/ui/data-table/).

## `<bc-toolbar>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `color` | String |  | 'secondary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `elevate-on-scroll` | Boolean |  | false | With `sticky`: no shadow until the content is scrolled under the toolbar |
| `elevation` | String |  | 'md' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `height` | String |  | undefined | CSS height in any suitable unit; the toolbar grows when its content is higher |
| `icon-clear` | String |  | 'close' | Icon of the button that clears the selection |
| `icon-provider` | String |  | 'mdi' | Icon provider |
| `inert` | Boolean |  | false | Not usable, but looks like normal |
| `labels` | Object |  | {} | Texts merged over `{ clear: 'Clear selection', selected: '{count} selected' }`, e.g. for translations |
| `padding` | Array |  | ['py-1', 'px-2'] | An array of CSS padding classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `roundness` | String |  | 'sm' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `v-model:selected` | Number |  | undefined | How many things are selected, e.g. the rows of a table. Above `0`, the count, a clear button and the `selection` slot take the place of the toolbar's content. Use it with `v-model:selected` |
| `selected-color` | String |  | undefined | The `color` while something is selected |
| `selected-variant` | String |  | undefined | The `variant` while something is selected |
| `size` | String |  | 'md' | Component font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `sticky` | Boolean |  | false | Stays at the top of the page, or of the box that scrolls, while its content scrolls |
| `sticky-offset` | String |  | '0px' | With `sticky`: the distance from the top, e.g. the height of a fixed header |
| `variant` | String |  | 'solid' | One of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `z-index` | Number |  | 10 | CSS `z-index` of a `sticky` toolbar |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:selected` | Number | The clear button was pressed; always `0` |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The toolbar's parts |
| `selection` | Shown after the count while something is selected, usually a `bc-toolbar-actions`; gets `count` and `clear()` |

## `<bc-toolbar-actions>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `arrow-keys` | Boolean |  | false | One Tab stop for all buttons and links, with the left and right arrow keys, Home and End moving between them (the WAI-ARIA toolbar pattern). Fields and radio groups keep their own keys |
| `collapse` | Boolean |  | true | Moves the `items` that don't fit into a menu at the end; otherwise they wrap |
| `icon-more` | String |  | 'dots-vertical' | Icon of the menu button |
| `icon-provider` | String |  | 'mdi' | Icon provider |
| `items` | Array |  | [] | The actions as buttons: `{ label, icon, value, hint, color, disabled, divider, showLabel }`. With an `icon`, the `label` is the button's name and tooltip; `divider` draws a line before the item, `showLabel` overrides `show-labels` for it |
| `labels` | Object |  | {} | Texts merged over `{ more: 'More actions' }`, e.g. for translations |
| `menu-z-index` | Number |  | 1100 | CSS `z-index` of the menu |
| `show-labels` | Boolean |  | false | Shows the labels beside the icons |
| `size` | String |  | 'sm' | Font size of the `items`. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `x-align` | String |  | 'right' | Horizontal alignment, one of `left`, `center`, `right` or `justify` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `click:item` | Object | One of the `items` was pressed, as a button or in the menu |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `before` | Your own controls before the `items` |
| `default` | Your own controls, after the `items`. The class `bc-toolbar-btn` gives a ghost `bc-btn` the toolbar's text color |

## `<bc-toolbar-divider>`

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

## `<bc-toolbar-icon>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `width` | String |  | '40px' | CSS `width` in any suitable unit |
| `x-align` | String |  | 'center' | Horizontal alignment, one of `left`, `center`, `right` or `justify` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The default Vue slot |

## `<bc-toolbar-spacer>`

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

## `<bc-toolbar-title>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `font-weight` | String |  | 'semibold' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `sub-title` | String |  | undefined | A smaller second line |
| `truncate` | Boolean |  | true | Cuts a long title with an ellipsis; otherwise it wraps |
| `width` | String |  | 'w-full' | One of the CSS `width` classes, available in the [utility styles](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `x-align` | String |  | 'left' | Horizontal alignment, one of `left`, `center`, `right` or `justify` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `default` | Default | Default JavaScript events |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The title |
| `sub-title` | The second line, instead of the `sub-title` prop |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- the actions that don't fit move into a menu: make the window narrow -->
    <bc-toolbar :class="['mb-4']">
      <bc-toolbar-icon>
        <bc-icon name="file-document" />
      </bc-toolbar-icon>
      <bc-toolbar-title :sub-title="message">Annual report</bc-toolbar-title>
      <bc-toolbar-actions arrow-keys aria-label="Document" :items="actions" @click:item="message = `${$event.label} pressed`" />
    </bc-toolbar>
    <!-- select mails: the toolbar shows their number and what can be done with them -->
    <bc-toolbar :selected="selected.length" selected-color="primary" sticky elevate-on-scroll :class="['mb-2']" @update:selected="clear">
      <bc-toolbar-title>Inbox</bc-toolbar-title>
      <template #selection>
        <bc-toolbar-actions :items="selectionActions" @click:item="onSelectionAction" />
      </template>
    </bc-toolbar>
    <bc-checkbox v-for="mail in mails" :key="mail.id" v-model:checked="mail.checked" :label="mail.subject" :class="['p-2']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      message: 'Nothing pressed yet',
      actions: [
        { value: 'undo', label: 'Undo', icon: 'undo' },
        { value: 'redo', label: 'Redo', icon: 'redo' },
        { value: 'print', label: 'Print', icon: 'printer', divider: true },
        { value: 'share', label: 'Share', icon: 'share-variant' },
        { value: 'download', label: 'Download', icon: 'download' }
      ],
      selectionActions: [
        { value: 'read', label: 'Mark as read', icon: 'email-open' },
        { value: 'delete', label: 'Delete', icon: 'delete' }
      ],
      mails: [
        { id: 1, subject: 'Your invoice for January', checked: false },
        { id: 2, subject: 'Lunch on Friday?', checked: false },
        { id: 3, subject: 'Minutes of the meeting', checked: false }
      ]
    }
  },
  computed: {
    selected () {
      return this.mails.filter(mail => mail.checked)
    }
  },
  methods: {
    clear () {
      this.mails.forEach(mail => {
        mail.checked = false
      })
    },
    onSelectionAction (item) {
      if (item.value === 'delete') {
        this.mails = this.mails.filter(mail => !mail.checked)
      } else {
        this.clear()
      }
    }
  }
}
</script>
```
