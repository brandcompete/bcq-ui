# `<bc-image-loupe>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-image-loupe>` (ui): the image and, while `visible`, a lens over it that draws the same image as a CSS background, `zoom` times as large as on the page and moved so that the point under the pointer is in its center. The point (`x`, `y`) is kept as a share of the image and its size measured on every move, so resized images need no observer. `zoom-src` is a second background above `src`: it covers it once loaded, and isn't requested before the lens is shown. The background is placed from the border box (`background-origin`), or the border would shift it.

Touch: the lens shows after a finger rested for `HOLD` ms (a quicker move scrolls the page), above the finger. While it shows, a non-passive `touchmove` listener keeps the page from scrolling, added by hand because `touch-action` can't change during a touch. Keyboard: the image is a Tab stop, the first arrow key shows the lens.
