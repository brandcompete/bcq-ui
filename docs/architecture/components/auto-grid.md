# `<bc-auto-grid>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

A CSS grid of equal columns, as many as fit: `repeat(auto-fill, minmax(min(100%, <track>), 1fr))` in an inline style
(`componentStyle`). It has no column component: every child element is one item.

- **Why not a `grid` class**: the utility class name `grid` belongs to `<bc-grid>` (a flex row, `grid.css`), so
  `display: grid` lives in the component's own `<style>` block (`.bc-auto-grid`).
- **`min(100%, ...)`**: without it, a container narrower than `min-item-width` overflows; with it, one item takes the
  full width.
- **`max-columns`**: the track becomes `max(<min-item-width>, calc((100% - (n - 1) * gap) / n))`: never narrower than
  a 1/n share of the row, so at most n columns fit. Needs the gap as a length, hence `GAPS` (the `gap-*` utility
  classes' scale, 0 to 4) instead of a `gap-*` class.
- **`fit`**: `auto-fit` instead of `auto-fill`: empty tracks collapse, so a short row stretches its items.
- **`align`**: the `align-items-*` utility classes (the grid's default is stretch).

**Which of the three**: `<bc-grid>` (flexbox, 12 columns, sizes per screen size on each column: placed layouts),
`<bc-auto-grid>` (many items of the same kind, no breakpoints), `<bc-table-layout>` (rows and cells lining up both
ways, not responsive). The auto-grid page compares them in a table (`config.comparison` in its JSON), and the
descriptions of the three pages link to each other: keep both when one of them changes.

Possible follow-ups: `dense` and a way for items to span several columns or rows (useless without each other), grid
utility classes under a name that doesn't clash with `grid`.
