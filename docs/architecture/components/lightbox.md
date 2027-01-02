# `<bc-lightbox>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-lightbox>` (ui) is a fullscreen overlay around `<bc-carousel>`, which does the swiping, looping, transitions and arrows. The overlay is its own (like `<bc-bottom-sheet>`'s): teleported, `v-scroll-lock`, Tab trap, the focus on the dialog itself and back on closing. It is dark in both themes.

Gestures: the stage listens in the capture phase, so it knows what a gesture is before the carousel. One pointer: `pan` when zoomed (the carousel's `swipe` is off then), `pull` (touch only, downwards: closes past `CLOSE_DISTANCE`), sideways is left to the carousel. Two pointers: `pinch`; the first finger has already started a swipe, so the carousel's `cancelSwipe()` ends it, and the second `pointerdown` never gets there. The carousel's `touch-action` is overridden with `none`. Double taps are counted in `onTap()` for mouse and touch alike. `moved` keeps the click after a gesture from closing the lightbox.

Zoom: `scale`, `x` and `y` of the current image only, reset on every change of the image and on window resizes. `zoomTo()` keeps the given point in place, `moveTo()` stops at the edges, measured on the first child of the layer (the image, or the element in the `item` slot).

Keys are handled on the overlay, with the carousel's own `keyboard` off: the arrows change the image wherever the focus is, and move it while it is zoomed (Page Up/Down then still change it). The thumbnails are one Tab stop.

Loading: the carousel renders every slide, but `seen` lets only the current image and its neighbors have content (`preload()`).

Loupe (`loupe`): the images are then `<bc-image-loupe>`s, `disabled` until the toolbar button turns them on (`loupeOn`, off again on every opening), so turning it on doesn't load an image again. The loupe and the zoom exclude each other: `zoomTo()` puts the loupe away. A finger that rests holds the loupe (its `touching`), and the lightbox then cancels the carousel's swipe; a quick move calls the loupe's `hide()`, so it doesn't show during a swipe. Its image is limited with container units of the layer (`cqw`, `cqh`), because its root has the size of the image.
