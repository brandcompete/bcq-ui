# Chmod (`bc-chmod`)

Docs: https://bcq-ui.brandcompete.com/forms/chmod/

The `chmod` [form component](https://bcq-ui.brandcompete.com/forms/) shows and sets the permissions of a file on Unix systems: read, write and execute for the owner, the group and others, as checkboxes or switchers. The value is the octal mode, e.g. `644`, which can also be typed or pasted, and is shown in its symbolic form, `rw-r--r--`. The setuid, setgid and sticky bits are optional, a read-only view only displays a mode, and with a file name the matching `chmod` command is ready to copy.

## `<bc-chmod>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | String \| Number |  | '' | The mode: octal (`755`, `0755`, `4755`; a number is read by its digits) or symbolic as `ls` shows it (`rwxr-xr-x`). Emitted as octal text: three digits, four with a special bit, `''` when cleared |
| `block` | Boolean |  | false | Render as `block` or `inline-block` level element |
| `control` | String |  | 'checkbox' | The controls in the table: `checkbox` or `switcher` |
| `disabled` | Boolean |  | false | Sets the component to disabled |
| `file-name` | String |  | undefined | Shows the command setting the mode on this file, e.g. `chmod 755 deploy.sh`, with a copy button; names with spaces or special characters are quoted |
| `hint` | String |  | undefined | A text below the component; a failed rule's message replaces it |
| `icon-allowed` | String |  | 'check' | With `readonly`: the icon of a permission that is set |
| `icon-checked` | String |  | 'checkbox-marked-outline' | Icon of a checked checkbox |
| `icon-denied` | String |  | 'minus' | With `readonly`: the icon of a permission that isn't set |
| `icon-provider` | String |  | 'mdi' | The [icon](https://bcq-ui.brandcompete.com/ui/icon/) `provider` |
| `icon-unchecked` | String |  | 'checkbox-blank-outline' | Icon of an unchecked checkbox |
| `inert` | Boolean |  | false | Sets the HTML `inert` attribute: the component can't be clicked or focused, without the disabled look |
| `label` | String |  | undefined | The label above the table; without one, set an `aria-label` |
| `labels` | Object |  | {} | Texts, merged over the defaults: `{ who: 'Who', owner: 'Owner', group: 'Group', others: 'Others', read: 'Read', write: 'Write', execute: 'Execute', special: 'Special', setuid: 'setuid', setgid: 'setgid', sticky: 'sticky', octal: 'Octal', symbolic: 'Symbolic', allowed: 'yes', denied: 'no', copy: 'Copy command' }` |
| `name` | String |  | undefined | The `name` of a hidden input with the octal text, for native forms |
| `readonly` | Boolean |  | false | Only shows the mode: icons instead of controls, the octal text instead of the field |
| `rules` | Array |  | [] | Validation rules for the octal text (`''` without a mode), checked in order; the first failed rule's message replaces the hint and marks the field invalid. Strings (`'required'`, `'email'`), objects (`{ minLength: 3, message: '...' }`) or functions returning `true`, a message or a Promise; see the [async form](https://bcq-ui.brandcompete.com/forms/async-form/) for every rule |
| `show-octal` | Boolean |  | true | Shows the octal field; it takes symbolic text too, e.g. pasted from `ls -l` |
| `show-symbolic` | Boolean |  | true | Shows the symbolic form, e.g. `rwxr-xr-x` |
| `size` | String |  | 'sm' | Font size. One of the [typography](https://bcq-ui.brandcompete.com/content/typography/) font-size treatments |
| `special` | Boolean |  | false | Adds the setuid, setgid and sticky bits. Without it they are kept as they are in the value |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `'blur'` on every change and on focus out, `'input'` on every change, `'submit'` only by the form or `validate()`. A field showing a message is checked again on every change, so the message goes once the value is fixed |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:value` | String | Emitted on updating the `v-model:value`, with the octal text |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `validate()` | Promise | Checks the `rules` now and shows the first failed rule's message; resolves to whether the value is valid |
| `resetValidation()` | undefined | Hides the message without checking (a check still running is ignored) |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-chmod v-model:value="mode" label="Permissions" file-name="deploy.sh" />
    <p :class="['my-3']">Mode: {{ mode }}</p>
    <!-- switchers, with the setuid, setgid and sticky bits -->
    <bc-chmod v-model:value="folderMode" label="Shared folder" control="switcher" special />
    <!-- only viewing: a mode as ls shows it -->
    <bc-chmod value="-rw-r-----" label="secrets.env" readonly :class="['mt-4', 'block']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      mode: '755',
      folderMode: '1777'
    }
  }
}
</script>
```
