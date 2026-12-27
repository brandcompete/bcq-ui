# `<bc-watermark>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-watermark>` (ui): an inline SVG with `<pattern>`s, each filling a `<rect>`, instead of a CSS background image: it prints, uses the page's fonts and `currentColor`, and shows images of any origin (a canvas would need CORS). Three modes: around the slot (`relative` wrapper, without a z-index, which would trap the content's menus), over an element (`-cover`: `target` teleports into it, or the parent when there is no slot; `:where(:has(> .bc-watermark-cover))` positions that element unless it has a position of its own), and `page` (`-page`: fixed, teleported into `.bc-app` like `<bc-scroll-progress>`).

- The tile (`tile`) is one mark plus `gap`. `staggered` draws two patterns (`rows`) with an empty row in each tile, the second one shifted into the empty rows, rather than one tile with half marks at its edges: Chrome cuts off marks with an `opacity` that cross a tile's edge (only at some widths). The rotation is the patterns' (`patternTransform`), so the tiles stay plain rectangles.
- The opacity is set on the marks inside the patterns (`fill-opacity` on the text), not on the svg: Chrome's PDFs of a pattern in a see-through element are shown mirrored and oversized by macOS (Preview). Check a printed PDF after changing how the marks are drawn.
- The text's size comes from `getBBox()` of a hidden copy outside the pattern (`data-measure`), again on text/size/weight changes, once the web fonts are loaded, and through a ResizeObserver when the watermark was hidden. Until then (the server's HTML) it is estimated.
- The svg is bound with a function ref (`setSvg()`), since a deferred teleport renders after `mounted()`.
- Native top-layer elements (`popover`, `<dialog>`) are above a page watermark, whatever its z-index.
