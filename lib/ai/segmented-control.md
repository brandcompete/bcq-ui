# Segmented Control (`bc-segmented-control`)

Docs: https://bcq-ui.brandcompete.com/forms/segmented-control/

`Segmented Control` is a [form component](https://bcq-ui.brandcompete.com/forms/) for choosing one of a few options shown side by side: a time range, a view, an alignment or a plan. The segments take labels, icons or both, and the chosen one stands out in its own variant. It is an exclusive [button group](https://bcq-ui.brandcompete.com/ui/btn-group/), a radio group for screen readers with one Tab stop and the arrow keys moving the choice, plus a label, a hint and validation `rules` for use in an [async form](https://bcq-ui.brandcompete.com/forms/async-form/).

## `<bc-segmented-control>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | String \| Number |  | undefined | The chosen item's `value`, `null` while nothing is chosen |
| `block` | Boolean |  | false | Full width, the segments sharing it equally; otherwise inline, as wide as its segments (or `width`) |
| `color` | String |  | 'primary' | One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `disabled` | Boolean |  | false | Disables the component |
| `elevation` | String |  | 'none' | One of the [shadow](https://bcq-ui.brandcompete.com/content/elevation/) utility CSS classes |
| `error` | Boolean |  | false | Shows the error state |
| `font-weight` | String |  | 'medium' | One of the CSS `font-weight` [typography](https://bcq-ui.brandcompete.com/content/typography/) classes |
| `hint` | String |  | undefined | Text under the control; a failed rule's message replaces it |
| `icon-provider` | String |  | 'mdi' | Icon provider of the items' icons |
| `inert` | Boolean |  | false | Disables the component without a visual clue |
| `items` | Array |  | [] | The segments: strings or numbers (value and label), or `{ value, label, icon, hint, disabled }`. A segment with only an icon is named for screen readers by its `hint`, which is also its tooltip |
| `label` | String |  | undefined | Label above the control, naming it |
| `labels-uppercase` | Boolean |  | false | Uppercase label and hint |
| `name` | String |  | undefined | Name of a hidden input carrying the value in a native form submit |
| `roundness` | String |  | 'full' | One of the `border-radius` CSS classes, available in the [utility CSS classes](https://bcq-ui.brandcompete.com/content/utility-css-classes/) |
| `rules` | Array |  | [] | Validation rules for the value, checked in order; the first failed rule's message replaces the hint and marks the control invalid. Strings (`'required'`), objects or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `selected-variant` | String |  | 'solid' | Variant of the chosen segment, over the others' `variant` |
| `size` | String |  | 'sm' | Component size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `uppercase` | Boolean |  | false | Uppercase segment labels |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on focus out (and on every change), `'input'` on every change, `'submit'` only by the form or `validate()` |
| `variant` | String |  | 'soft' | Variant of the segments that aren't chosen (the track), one of the [UI color](https://bcq-ui.brandcompete.com/content/colors/) variants |
| `width` | String |  | undefined | CSS width when not `block` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `change` | String \| Number | Emitted when another segment is chosen (by click or the arrow keys) |
| `update:value` | String \| Number | Emitted on updating the `v-model:value` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `select(value)` | undefined | Chooses a value |
| `focus()` | undefined | Focuses the chosen segment, else the first enabled one |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- strings as items; the arrow keys move the choice -->
    <bc-segmented-control v-model:value="range" label="Range" :items="['Day', 'Week', 'Month', 'Year']" @change="onChange" />
    <p :class="['mt-2', 'mb-4', 'text-sm', 'opacity-70']">{{ status }}</p>
    <!-- icons and labels, full width -->
    <bc-segmented-control v-model:value="layout" label="Layout" :items="layouts" color="secondary" block :class="['mb-4']" />
    <!-- icons only: each is named by its hint -->
    <bc-segmented-control v-model:value="align" label="Alignment" :items="alignments" variant="outline" selected-variant="solid" />
    <p :class="['mt-4']">Range: {{ range }}, layout: {{ layout }}, alignment: {{ align }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      range: 'Week',
      layout: 'list',
      align: 'left',
      status: 'Choose a range',
      layouts: [
        { value: 'map', label: 'Map', icon: 'map-outline' },
        { value: 'list', label: 'List', icon: 'format-list-bulleted' },
        { value: 'grid', label: 'Grid', icon: 'view-grid-outline' }
      ],
      alignments: [
        { value: 'left', icon: 'format-align-left', hint: 'Align left' },
        { value: 'center', icon: 'format-align-center', hint: 'Align center' },
        { value: 'right', icon: 'format-align-right', hint: 'Align right' }
      ]
    }
  },
  methods: {
    onChange (value) {
      this.status = `Range changed to ${value}`
    }
  }
}
</script>
```
