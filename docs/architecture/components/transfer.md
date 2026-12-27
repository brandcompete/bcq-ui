# `<bc-transfer>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-transfer>` (forms): two WAI-ARIA multi-select listboxes (`source`, `target`; one Tab stop each, the focus stays on the listbox and `aria-activedescendant` names the active option) with move buttons between them. The state is only `v-model:value`, the target's values in its order (`itemsBySide`): the source shows the other items in the `items` order, and values no item has are kept. `checked`, `active` and `search` are per list and hold values, not indexes, so they survive items changing; `checkedBySide` drops what is no longer in the list or is disabled, so nothing has to be cleaned up when the value changes from outside.

- Search (`filterable`, `fold()` from the command palette): select all, shift ranges and the arrow keys work on the options shown; checked options stay checked while hidden and are moved too (the count in the header includes them). Reordering is off while the target is searched, since an option's neighbours may be hidden.
- `move()` makes the option after the moved ones active, so the keyboard goes on from there. A clicked move button becomes disabled and would lose the focus, so `moveChecked()` focuses the list the items came from (the other one when it is empty). A double click is two toggles that cancel out, then the move. `max` disables the add button when the checked options don't fit; nothing is moved partly.
- Keys: arrows, Home/End, Space (toggle), Shift + arrows (extend), Ctrl/Cmd + A, Enter (move the checked options, or the active one), Alt + Up/Down (reorder).
- The lists stack by a container query (480px) on an inner element, not the root, because `container-type` would take the root's width out of its parent's layout. The empty text is outside the listbox (which may only contain options), moved over it.
