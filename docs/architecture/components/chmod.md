# `<bc-chmod>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-chmod>` (forms): the value is kept as a number (`mode`, 0 to 0o7777, null without a valid one; mirrors `v-model:value`), read and written by the pure functions of `chmod/mode.js`: `parseMode()` takes octal (`755`, `0755`, `0o755`, a Number by its digits) and symbolic text as `ls` shows it, `toOctal()` gives three digits, four with a special bit. The component always emits that octal text, `''` when cleared.

The table: rows are octal digits (`shift`), columns the digit's bits; `special` adds a second `<tbody>` with its own header row for setuid, setgid and sticky. Without `special` these bits are kept and still shown in the texts. The cells are `<bc-checkbox>` or `<bc-switcher>` (`control`), each with a full label ("Owner: Read") that CSS hides: `aria-labelledby` also reads hidden elements, and the table's headers show the same. With `readonly` the cells are icons with sr-only text instead of controls, so nothing looks clickable and it is still readable by screen readers (unlike `inert`).

The octal field writes to `draft` while it is typed in: every complete mode (also symbolic text, e.g. pasted) is applied at once, unfinished text goes back to the current mode on leaving the field, an emptied field clears the value.

`file-name` shows the `chmod` command with a copy button; the name is quoted for a shell by `shellArgument()`.
