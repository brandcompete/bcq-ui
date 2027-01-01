# `<bc-description-list>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-description-list>` (ui): a `<dl>` with a `<div>` per pair (the only wrapper HTML allows there). Responsive without breakpoints or measuring: the columns are `<bc-auto-grid>`'s track formula, and in the horizontal layout a pair is a wrapping flex row whose value has a fixed `flex-basis` (12rem), not one depending on its text, so the values of all pairs go under their labels at the same width.

Dividers: every item has a top border and `clip-path` cuts the first pixels of the list (two: the list can start between two pixels), because CSS can't tell which items are in the first row of a varying number of columns. The other sides are not clipped.

Edited values: `<bc-inline-edit>` does the editing, `rules` and `save`; its padding is taken back with a negative margin, so its text lines up with the other values. `update:items` gives a new array with a changed copy of the item, nothing is written into the app's objects.
