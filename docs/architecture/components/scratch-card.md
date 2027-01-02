# `<bc-scratch-card>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-scratch-card>` (ui): the slot's content sizes the card, a `<canvas>` over it is the cover. `paint()` draws the whole cover (the theme color with a sheen and `labels.cover`, or `cover-image` as `object-fit: cover`) and then all `strokes` again (`destination-out`), which are kept in shares of the card's size, so a resize, a theme change (a MutationObserver on `.bc-app`'s class) or a late font or image keeps what was scratched off. A canvas can't read theme classes: the colors come from a hidden element (`colors` ref). Before the first `paint()` (also in server-rendered HTML) the content is `visibility: hidden`, so it never flashes.

The brush (`createBristles()`, `drawBristles()` in `scratch.js`) is a bundle of bristles, each drawing its own thin line: dense in the middle, loose at the edge, lifted off now and then, and turned in every stroke, so a second one takes what the first left. Its variation comes from a hash, not `Math.random()`, so strokes look the same when they are drawn again.

Progress: `scratch.js` counts the cells of a grid whose centers are under a stroke (`SOLID_SHARE` of the brush, for its loose edge), instead of reading pixels (slow, and forbidden on a canvas with another site's image). From `threshold` percent on `reveal()` fades the canvas out.

Accessibility: covered content is `inert` and `aria-hidden`; the reveal button is always there for screen readers and the keyboard, visible only when focused unless `show-button`. Revealing by the button moves the focus to the content. `touch-action: none` on the cover, so scratching doesn't scroll the page; `data-no-swipe` keeps a carousel from moving.
