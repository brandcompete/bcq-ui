# `<bc-segmented-control>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-segmented-control>` (forms) is an exclusive `<bc-btn-group>` (its radio group semantics and keys) with a label (`aria-labelledby`), a hint/message (`aria-describedby`), the validation mixin (`validatesOnChange`) and a hidden `<input>` for `name`; `items` (strings/numbers or `{ value, label, icon, hint, disabled }`) become the group's buttons named by value, the chosen one drawn in the group's `selected-variant` (solid on a soft track by default). The invalid state is an `outline` on the group (its class has no "outline" in it, so colors.css leaves it alone).
