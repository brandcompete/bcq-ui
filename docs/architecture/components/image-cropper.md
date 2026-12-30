# `<bc-image-cropper>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

The geometry is in `image-cropper/crop.js` (no DOM). The frame stands in the middle of the stage, the image moves under it.

- **State** is independent of the stage's size: `point` (the image pixel under the frame's middle), `zoom` (1 = the turned image
  just covers the frame), `turns` + `angle`, `flipped`, and for `aspect-ratio="free"` `free: { ratio, share }`. So a resize, or a
  stage not laid out yet (closed dialog), changes nothing about the crop.
- **Always covered**: `center` is `point` clamped by `clampCenter()`; interactions start from `center`, nothing else has to clamp.
- **Order**: mirrored first, then turned (`toImage()`/`toScreen()`, the CSS transform, the canvas and `v-model:crop` agree; `crop`
  counts from the corner of the turned image's box, as sharp's flop, rotate, extract; the
  browser has applied the photo's EXIF rotation before all of it). `flip()` mirrors what is seen, so it negates the angle.
- **Free frame**: stays in the middle, so a handle moves both sides; `resizeFrame()` keeps the image's scale, which can exceed `max-zoom` (`sliderMax`).
- **`crop` coming back** from the parent is recognized by `lastEmitted`; a new `image` ignores the old one's crop the same way.
- **Wheel** zooms only with the focus on the stage or while pinching (`ctrlKey`), so the page scrolls past it.
- **Export**: a canvas in the original's pixels (`MAX_OUTPUT`) or `output-width`. `crossorigin` is set before `src`, so an image
  without CORS fails at loading (`error`), not at the export.
