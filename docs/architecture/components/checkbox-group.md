# `<bc-checkbox-group>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-checkbox-group>` (forms) renders `<bc-checkbox>`es from an `items` prop (strings/numbers or `{ value, label, disabled }`, `normalizedItems`), not from child components like `<bc-radio-group>`: the `select-all` checkbox needs every value. `v-model:value` is an array, emitted in the items' order with values no item has kept at the end (`emitValues()`). Select all is checked when every enabled item is, indeterminate when some are, and only toggles the enabled items (disabled ones keep their state); `max` disables the unchecked items once reached, and select all then only checks everything when that stays within it (`canSelectAll`). Vertical groups indent the items under select all.
