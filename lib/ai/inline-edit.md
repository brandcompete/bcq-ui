# Inline Edit (`bc-inline-edit`)

Docs: https://bcq-ui.brandcompete.com/forms/inline-edit/

The `inline-edit` [component](https://bcq-ui.brandcompete.com/forms/) shows a value as text and turns it into a field when clicked: Enter or leaving the field saves, Escape cancels. It suits detail pages and lists, where a whole form would be too much for changing one thing. The built-in field is for text and numbers, and the `editor` slot takes any other, such as a [dropdown](https://bcq-ui.brandcompete.com/forms/dropdown/). Values can be checked with rules and saved on a server first: the field stays open when that fails.

## `<bc-inline-edit>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:editing` | Boolean |  | false | Whether the field is open; setting it opens the field, or closes it without saving |
| `v-model:value` | String \| Number \| Array \| Object |  | undefined | The value; only changes once it is saved |
| `actions` | Boolean |  | true | Shows the save and cancel buttons; without them, use the keyboard or leave the field |
| `block` | Boolean |  | true | Render as `block` or `inline-block` level element |
| `blur-action` | String |  | 'save' | What leaving the built-in field does: `'save'`, `'cancel'` or `'stay'` (keeps it open). Fields in the `editor` slot always stay open |
| `color` | String |  | 'primary' | Color of the buttons. One of the [UI colors](https://bcq-ui.brandcompete.com/content/colors/) |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `font-weight` | String |  | 'normal' | Font weight of the text. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-weight treatments |
| `hint` | String |  | undefined | A text below, replaced by a failed rule's message or a failed save's error |
| `icon` | String |  | 'pencil-outline' | Icon after the text; with a mouse it only shows on hover and keyboard focus |
| `icon-cancel` | String |  | 'close' | Icon of the cancel button |
| `icon-provider` | String |  | 'mdi' | The [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider` |
| `icon-save` | String |  | 'check' | Icon of the save button |
| `inert` | Boolean |  | false | Sets the HTML `inert` attribute, without the disabled look |
| `label` | String |  | undefined | The label above; without one, name it with `aria-label` |
| `labels` | Object |  | {} | Texts, merged over the defaults: `{ edit: 'Edit', empty: 'Empty', save: 'Save', cancel: 'Cancel', saved: 'Saved', failed: 'Saving failed, please try again' }` |
| `max-length` | Number |  | undefined | Maximum number of characters in the built-in field |
| `multiline` | Boolean |  | false | Several lines: Enter adds a line, Ctrl/Cmd + Enter saves |
| `name` | String |  | undefined | The `name` of the built-in field |
| `placeholder` | String |  | undefined | Shown when there is no value, instead of `labels.empty` |
| `rules` | Array |  | [] | Validation rules for the value being saved, checked in order; the first failed rule's message replaces the hint, and the value is not saved. Strings (`'required'`, `'email'`), objects (`{ minLength: 3, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `save` | Function |  | undefined | `(value, previous) => Promise`, called before the value changes, e.g. to store it on a server. The field shows that it is saving; when the Promise is rejected, it stays open with the error's message |
| `size` | String |  | 'sm' | Font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `type` | String |  | 'text' | Type of the built-in field, e.g. `'email'` or `'number'` (whose value is a number, `null` when empty) |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | The rules are always checked when saving; `'input'` also checks them while typing |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `cancel` | undefined | Emitted when editing is cancelled |
| `update:editing` | Boolean | Emitted when the field opens or closes |
| `update:value` | Any | Emitted once a changed value is saved |

### Slots

| Slot | Description |
| --- | --- |
| `default` | The text when not editing, e.g. a formatted value; no links or buttons, since it is inside a button. Slot props: `value` and `empty` |
| `editor` | Another field instead of the text field. Slot props: `value` (being edited), `update(value)`, `save(value)` (the value is optional: saves a choice at once), `cancel()`, `invalid` and `saving` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `cancel()` | undefined | Closes the field without saving |
| `commit()` | Promise | Saves and closes the field; resolves to whether it was saved |
| `edit()` | undefined | Opens the field |
| `focus()` | undefined | Focuses the field, or the text when it is closed |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <!-- click the text; enter or leaving the field saves, escape cancels -->
    <bc-inline-edit v-model:value="person.name" label="Name" :rules="[{ required: true, message: 'A name is needed' }]" :class="['mb-3']" />
    <bc-inline-edit v-model:value="person.age" label="Age" type="number" :rules="[{ min: 18 }]" :class="['mb-3']" />
    <!-- another field in the editor slot: choosing saves at once -->
    <bc-inline-edit v-model:value="person.status" label="Status" :class="['mb-3']">
      <template v-slot:editor="{ value, save }">
        <bc-dropdown :value="[value]" :items="statuses" :visible-items="3" @update:value="save($event[0])" />
      </template>
    </bc-inline-edit>
    <bc-inline-edit v-model:value="person.notes" label="Notes" multiline placeholder="Add a note" :class="['mb-3']" />
    <!-- saved on a server first (here a pretended one): "error" fails and keeps the field open -->
    <bc-inline-edit v-model:value="project" label="Project" :save="saveProject" size="lg" font-weight="semibold" />
    <p :class="['mt-3', 'text-sm', 'opacity-70']">{{ person }} {{ project }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      person: { name: 'Ada Novak', age: 34, status: 'Active', notes: '' },
      project: 'Website relaunch',
      statuses: ['Active', 'On leave', 'Left'].map(value => ({ value, label: value }))
    }
  },
  methods: {
    saveProject (value) {
      return new Promise((resolve, reject) => {
        setTimeout(() => value === 'error' ? reject(new Error('The server said no')) : resolve(), 1000)
      })
    }
  }
}
</script>
```
