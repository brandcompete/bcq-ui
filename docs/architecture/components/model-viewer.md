# `<bc-model-viewer>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-model-viewer>` (ui) is in two parts. The component (`model-viewer.vue`) has the toolbar, the states, the files from the visitor and all input (pointer, wheel, keys); it never imports three.js. The engine (`src/bcq-ui/engines/model-viewer-engine.js`, exported as `./model-viewer-engine`) has all three.js code and comes in through the `engine` prop, usually as an app default. Never import it from the component or from `src/bcq-ui/index.js`. `bcq-cli/model-viewer-engine.cjs` (in `build:bundle`) copies it to `lib/` unbuilt, so it may import nothing but `three`; the loaders of the formats are dynamic imports. `three` is an optional peer dependency.

The engine: `createModelViewer(container, settings)` gives `load`, `clear`, `set`, `rotate`, `roll`, `pan`, `zoom`, `fit`, `setView`, `toCanvas`, `memory` (for checks) and `dispose`. The camera is our own (a target, an orientation as a quaternion, a distance), not one of three's controls: `OrbitControls` can't roll, `TrackballControls` needs a constant loop, and this way touch, mouse, keys and `upright` share the same few functions. It draws only on changes (`requestRender()`), and not off screen. A model is fitted by the corners of its box, again on every resize until it is moved.

Loading: formats are told by content, not by name (an SPA answers a wrong URL with its HTML page). For the visitor's files a URL modifier finds textures by file name and gives `data:,` for missing ones, so nothing is ever requested from a server. Missing geometry is an error, missing textures and materials are listed in `missing` and under the model. Errors carry a `code`, the text comes from `labels.errors`. Draco, Meshopt and Basis are recognized and refused. `KHR_materials_pbrSpecularGlossiness`, dropped by three.js, is translated roughly (`readOldMaterials()`). `up: auto` turns STL files, which are z up.

The file dialog is filtered by ending (`FILE_ENDINGS`, set as `accept` in `openDialog()`), including BIN, MTL and textures, which have to be selectable along with the model. Not where the main pointer is a finger: phones and tablets don't know the endings and would refuse the models. The filter is only a help (dropped files and "all files" pass it by), the engine still checks the content.

Graphics memory: `disposeObject()` frees geometries, materials and textures on every change; unmounting also gives the WebGL context back, as browsers allow only a few. After a lost context the environment light has to be made again (`webglcontextrestored`).

Export: the canvas is transparent; `toCanvas()` draws it over the stage's background color, so exports have the theme's (or `--bc-model-viewer-background`). It is read in the task that rendered it, so `preserveDrawingBuffer` isn't needed.

The toolbar buttons get their look from `buttonAttrs()`. With `show-labels` (default) they have equal widths: `measureControls()` takes the fewest rows that fit at 120px and spreads the buttons evenly over them (CSS alone would fill the first rows), on resizes and when buttons come or go. So keep the default texts short; longer translations are cut, with the whole text in the title.

In full screen only the root's content is shown, so the views popover isn't teleported then.

The demo's models are in `public/models/`: most are drawn by `node bcq-cli/demo-models.cjs`, the truck and the guitar are CC BY 4.0 (`CREDITS.md` there; the page shows the credit, which the license requires).
