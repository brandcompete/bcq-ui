# `<bc-model-viewer>`: 3D model viewer on three.js, first (smaller) version

Status: the first version is built (2026-12-31), see `docs/architecture/components/model-viewer.md`. What is left is
under "Later" and "Open".

A viewer, not an editor. Category `ui`, tag `media`, for 3.41.0 (unreleased, on `dev`).

## three.js stays outside the library
- `three` becomes an optional peer dependency (dev dependency here); no bundle contains it, the component never imports it.
- A separate import, `bcq-ui/model-viewer-engine`, holds all three.js code. The app passes it once: `defaults: { BcModelViewer: { engine: () => import('.../model-viewer-engine') } }`.
- It loads when a viewer mounts, so it is safe on the server; each file format's loader loads only when needed.

## In the first version
- **Formats:** GLB/glTF, OBJ (with MTL), STL.
- **Sources:** `src` (URL or File), an open button, drag and drop. Several files at once for glTF/OBJ with textures. Local files never leave the browser.
- **Movement:** free rotation on three axes, pan, zoom, by mouse, touch and keyboard; `upright` keeps the model level.
- **Views:** fit, reset, front, back, left, right, top, bottom, 3D; auto-rotate; fullscreen.
- **Display:** shaded or wireframe, grid, axes, background from the light/dark theme.
- **Output:** PNG export on the theme's background, `'transparent'` possible.
- **States:** loading progress, readable errors (format, missing files, no WebGL), empty state with the drop area.
- **API:** `load`, `error`, `progress`, `update:view` events; `fit()`, `setView()`, `open()`, `toBlob()`, `download()` methods; `labels`; toolbar slot.

## Later
- FBX, PLY, compressed GLB (Draco, Meshopt), dimensions, see-through mode, clicking parts.
- Part tree, exploded view, cutting planes, measuring, labels on parts, animations.

## Limits
- No CAD formats (STEP, IGES, SolidWorks): convert to GLB first.
- Compressed GLB shows a clear error until support is added; worth testing one real truck file early.

## Open

- Moving parts (doors, wheels, steering): needs a model with animations or named parts and the "animations" item above.
- Not tested yet: a real CAD export of the company's (formats, sizes, compression), and full screen in a real browser
  window (headless Chrome refuses it).
- Dropping a folder: only files are read.
