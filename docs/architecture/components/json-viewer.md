# `<bc-json-viewer>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

A flat list of rows (`buildRows()` in `json-viewer/json.js`: `node`, `more` and `close` rows) in a `role="tree"`, not nested
components, so levels, positions and the keyboard all come from one array.

- **Row ids** are JSON pointers (`/users/0/name`), so what the user opened survives new `data`. The `#more`/`#close` suffixes
  can't clash with a child's id, which has a `/` there.
- **Open or closed**: `toggled[id]` (the user) wins, then the search (`found.open`), then the depth. A new `query` drops
  the user's choice for the rows it has to open. `found.open` also holds how many children have to be shown, so a match
  beyond `page-size` is never hidden.
- **Closing brackets** are `aria-hidden` rows. The copy button is only rendered in the hovered or focused row; it is a
  Tab stop there, so `onKeyDown` ignores keys whose target isn't the row itself.
- **Line numbers** (`line-numbers`) are those of the whole formatted text, folded or not, so they equal the lines of
  `JSON.stringify(data, null, 2)`. `countLines()` walks the whole data for that, only when they are on; a `more` row has no
  number. They are generated content with an empty alternative text.
- **Not JSON**: values with `toJSON()` (dates) are shown as they are serialized, circular references as a label.
- `class`/`style` go to the root, all other attributes to the tree (`aria-label` has to name it).
- No virtual scrolling: `page-size` limits what is rendered. The search walks the whole data on each change of `query`.
