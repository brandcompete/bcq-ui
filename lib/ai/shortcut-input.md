# Shortcut Input (`bc-shortcut-input`)

Docs: https://bcq-ui.brandcompete.com/forms/shortcut-input/

The `shortcut-input` [form component](https://bcq-ui.brandcompete.com/forms/) records a key combination for keyboard settings: click the field (or press Enter on it) and press the keys, which are shown as [keys](https://bcq-ui.brandcompete.com/ui/kbd/) while they are held. The value uses the [command palette](https://bcq-ui.brandcompete.com/ui/command-palette/)'s notation, such as `mod+shift+k`, where `mod` is ⌘ on macOS and Ctrl elsewhere. Escape cancels, Backspace clears, screen readers hear the shortcut in words, and validation rules can refuse shortcuts that are taken. Shortcuts the browser keeps for itself can't be recorded.

## `<bc-shortcut-input>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:value` | String |  | undefined | The shortcut in the [command palette](https://bcq-ui.brandcompete.com/ui/command-palette/)'s notation: modifiers and the key joined by `+`, e.g. `mod+shift+k` (`mod` is ⌘ on macOS and Ctrl elsewhere), `alt+f4`, `f1`; `null` when cleared |
| `block` | Boolean |  | false | Takes the whole width |
| `border-width` | Number |  | 1 | The field's border width in px |
| `clearable` | Boolean |  | true | Shows a clear button, and Backspace or Delete while recording empties the value |
| `color` | String |  | 'secondary' | The keys' color |
| `disabled` | Boolean |  | false | Disables the field |
| `error` | Boolean |  | false | Shows the field in the error state |
| `hint` | String |  | undefined | A hint below the field (replaced by a rule's message) |
| `icon-clear` | String |  | 'close' | The clear button's icon |
| `icon-provider` | String |  | 'mdi' | The icon font of `icon-clear` |
| `inert` | Boolean |  | false | Makes the field inert |
| `label` | String |  | undefined | The label above the field, also its name for screen readers |
| `labels` | Object |  | {} | The built-in texts, merged over the defaults: `{ clear: 'Clear shortcut', empty: 'Not set', field: 'Keyboard shortcut', more: '…', needsModifier: 'Add Ctrl, Alt or ⌘', placeholder: 'Click to record', recording: 'Press the keys…', recordingStatus: 'Recording. Press the keys, Escape to cancel.' }`; `field` names a field without a `label` |
| `labels-uppercase` | Boolean |  | false | Uppercase label and hint |
| `name` | String |  | undefined | Adds a hidden input with the value for a native form submit |
| `placeholder` | String |  | undefined | The text while empty (else `labels.placeholder`, or `labels.empty` when read-only) |
| `readonly` | Boolean |  | false | Shows the shortcut without recording |
| `require-modifier` | Boolean |  | false | Accepts only shortcuts with Ctrl, Alt or ⌘ (function keys excepted), so a plain key never takes typing away |
| `roundness` | String |  | 'sm' | The field's corner roundness |
| `rules` | Array |  | [] | Validation rules, as in the [async form](https://bcq-ui.brandcompete.com/forms/async-form/): `'required'`, objects or functions of the value (e.g. refusing a shortcut that is taken) |
| `size` | String |  | 'sm' | The font size |
| `use-mod` | Boolean |  | true | Writes ⌘ on macOS and Ctrl elsewhere as `mod`, so one value works on both; `false` records `meta` and `ctrl` as pressed |
| `validate-debounce` | Number |  | 0 | Milliseconds to wait after the last change before the rules are checked on input (`validate-on="input"`, or while a message is shown), e.g. for rules that ask a server; leaving the control, the form and `validate()` check at once |
| `validate-on` | String |  | 'blur' | When the rules are checked: `blur`, `input` or `submit` |
| `variant` | String |  | 'soft' | The keys' variant (outline while recording) |
| `width` | String |  | undefined | The field's width, e.g. `220px` |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `change` | String\|null | Emitted with the new shortcut when one is recorded or cleared |
| `record` | Boolean | Emitted when recording starts (`true`) and ends (`false`), e.g. to pause the app's own shortcuts meanwhile |
| `update:value` | String\|null | Emitted on updating the `v-model:value` |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `start()` | undefined | Focuses the field and starts recording |
| `cancel()` | undefined | Stops recording, keeping the value |
| `clear()` | undefined | Empties the value |
| `focus()` | undefined | Focuses the field |
| `validate()` | Promise | Checks the rules and shows the first failed rule's message; resolves to whether the value is valid |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-shortcut-input v-model:value="shortcut" label="Say hello" hint="Click, then press the keys" width="260px" @record="recording = $event" />
    <p :class="['mt-3']">Value: <code>{{ shortcut }}</code></p>
    <!-- v-shortcut runs the recorded shortcut (paused while recording) -->
    <bc-btn v-shortcut="{ keys: shortcut || [], disabled: recording }" variant="soft" :class="['mt-2']" @click="count++">
      Hello ({{ count }})
    </bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      shortcut: 'mod+shift+h',
      recording: false,
      count: 0
    }
  }
}
</script>
```
