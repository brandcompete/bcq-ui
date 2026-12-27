# `<bc-inline-edit>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-inline-edit>` (forms): a real `<button>` with the value, replaced by a `<bc-text-field>` (or the `editor` slot) while `currentEditing`. The field works on `draft`; `v-model:value` only changes in `commit()`, after the rules (the shared validation mixin, whose `validationValue` is the draft while editing) and the `save` function's Promise. An unchanged value closes without saving or emitting.

- Leaving the field (`onFocusOut()`, `blur-action`) is ignored while saving, when the focus stays inside, when the whole window lost it, and with an `editor` slot, whose popup may be elsewhere in the page. The buttons are `mousedown.prevent`, so clicking cancel isn't a blur first (Safari doesn't focus clicked buttons either).
- While saving the text field is `inert`, which takes its focus: `commit()` remembers it (`hadFocus`) and gives it back, to the field after a failure or to the text after saving; never when the user had already left.
- Escape is handled on the editor's wrapper (`onEscape()`), so it also works in the `editor` slot, but not while something in it is `aria-expanded`: the first Escape then only closes that popup (`<bc-popover>` listens on the document, later). A value passed to `save(value)` always returns the focus to the text, since a choice in a teleported popup leaves it nowhere.
- Escape is `preventDefault`ed, which keeps dialogs and popovers around it open; Enter too, so a form around it isn't submitted.
- The root's `aria-label` goes to the button and the input (`fieldName()`).
- The text has the field's height and offset, so nothing moves when it opens: check that after changing `<bc-text-field>`'s paddings.
