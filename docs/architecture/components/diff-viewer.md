# `<bc-diff-viewer>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`diff-viewer/diff.js` compares, the component only lays the result out in a native table (`<del>`/`<ins>` for the text).

- **`diffLists()`** is Myers' algorithm with the common start and end cut off first. Its cost grows with the square of the
  number of differences, so after `MAX_DISTANCE` it gives up and calls the whole middle replaced. Used for lines and, by
  `diffWords()`, for the words of the n-th removed and n-th added line of a change (no marks when they share under 30%).
- **`diffLines()`** returns blocks (`same`, `change`); folding (`context`) and split/unified rows are made from them in the
  component. The index of a block identifies its fold; new blocks reset `unfolded`.
- **Line breaks**: `\r\n` counts as `\n`, and a missing line break at the end of the text is not a difference.
- **`unify-below`** measures the component (ResizeObserver), not the screen. A server renders `mode` as it is.
- **Colors** are the `bg-<color>-soft` classes; the marked words are `currentColor` at 16%, so custom colors need nothing.
- Line numbers and `+`/`−` have `user-select: none`, so copied code is clean; screen readers get "added"/"removed" as text.
