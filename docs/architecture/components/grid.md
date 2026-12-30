# `<bc-grid>`, `<bc-grid-col>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

A flex row of 12 columns. The components only build class names; everything else is in `styles/grid.css`
(`{size}:col-*`, `{size}:col-offset-*`, `{size}:order-*`, `col-auto`, `col-hide-{size}`). `grid/sizes.js` has the list of
screen sizes (`SIZES`) and the validators both components share.

- **Screen sizes**: `xs` is phones only (`max-width: 575.98px`), `sm` to `xxl` apply from their width up. A new size
  needs its blocks in `grid.css` and `responsive.css`, `SIZES`, a prop on the column and the grid page's tables.
- **Values per size**: `offset` and `order` take a value or an object (`{ md: 2 }`); their responsive classes are
  `!important`, as they have to win over the plain ones (`order-first` is in `flexbox.css`).
- **`cols`**: the grid provides itself as `bcGrid` and the columns read `cols` from the nearest one, so a nested grid never
  gets the outer one's. Merged size by size; a column with `span` or `fixed` ignores it, because the grid's `{size}:col-*`
  classes would win over its own width.
- **`hide-on`** hides on exactly the named sizes, unlike the utility classes `{size}:hidden` (from that size up). Not
  named `hidden`: that is the native attribute, which still falls through.
- **`fill`** has to stay last in `grid.css` to win over the column sizes of every screen size.
- The widths of the five older sizes are fixed: other ones would lay out every app again.
- The page's demo and its generated code both come from `boxProps()` in `src/pages/content/grid.vue`: add new column props there.
