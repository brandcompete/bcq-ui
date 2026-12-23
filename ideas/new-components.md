# Idea: new components for the next releases

Status: **ideas** (notes from 2026-12-02, section 4 from 2026-12-11). Only open items: done ones are removed (the
release notes list them).

Picked to fill the gaps users notice first. Most of these can be assembled from existing components.

All of them follow the usual conventions (see `AGENTS.md`): options API, `v-model:<prop>` + `update:<prop>`,
the common props (`color: 'primary'`, `variant`, `size`, `roundness`, `elevation`, `disabled`, `inert`,
`iconProvider: 'mdi'`), `bc-*` CSS classes from `componentCssClasses`. New components start with `npm run bcq:create`;
`npm run bcq:docs-check` keeps their docs tables in sync once the props settle.

## 4. Proposals from 2026-12-11

Collected on 2026-12-11; names are suggestions. The inner loading overlay, the floating action button, the editor and the chat
message are built; what is left are the editor's follow-ups.

### 4.4 `<bc-editor>` follow-ups

Built on 2026-12-15 (`contenteditable` + `execCommand`, no dependencies). Decided with the user: `execCommand` for
inline formats, lists, alignment, indentation and undo/redo (deprecated, but in every browser, and it keeps the native
undo stack), own code for links, images, styles, pasting and sanitizing; only the new `{ items: [...] }` toolbar
format (Quill's arrays not accepted); images from the computer only as the `upload-image` event (the app uploads and
calls `insert(url)`); the styles are Normal, Heading 1-6, Quote and Code (no Title).

- **Validation**: the shared validation mixin (`rules`, `validate-on`, inside `<bc-async-form>`), and `max-length`
  with a counter (the `footer` slot can hold one meanwhile).
- **Output formats**: `output` `'text'` / `'markdown'`; a `formats` prop limiting the tools and pasted content.
- **Toolbar keyboard**: a single Tab stop (WAI-ARIA toolbar roving tabindex); now every control keeps its Tab stop
  and Left/Right move between them (the alignment radio group keeps its arrows).
- **Tables**, mentions, collaborative editing: only with a headless editor (Tiptap/ProseMirror) as an optional peer
  dependency.
- **Images**: resizing and alignment of inserted images (handles, selection logic); drag and drop / pasting of
  image files (as `upload-image`; a pasted screenshot is lost today).
- **Markdown-style typing**: `# ` becomes a heading, `- ` a list, `**bold**` bold; must not fire when unwanted
  (undoable, off in code blocks).
- **Find and replace**: rarely needed in form-sized editors.

## 5. Follow-ups for existing components

### 5.1 `<bc-layout>`: a push mode for the sidebars

Noted on 2026-12-21. Today a sidebar either squeezes the content (the default: the content margins animate) or
floats over it (`floating-sidebars`). The third common mode, **push** (Foundation's off-canvas, Semantic UI, Material's
"push drawer"), keeps the content's width and slides it sideways by the sidebar's width: to the right when the left
sidebar opens, to the left for the right one.

- **Decision (2026-12-21)**: not built yet; only once there is a real use (e.g. tablets in the HR demo app,
  `ideas/hr-backoffice-app.md`) or a request.
- **Why**: no reflow of the content (text, charts, tables) on every toggle, and a `translateX` instead of animated
  margins, as the sidebars themselves already slide (`sidebarTransform()`, see
  `docs/architecture/components/layout.md`); the dragged width (`sidebarWidth()`) would drive the content's transform
  in touch drags.
- **Against**: on desktops it pushes the content's far edge off-screen (worse than squeezing), and phones are served
  by the overlay mode.
- **API**: a `sidebars-mode` prop (`'squeeze' | 'push' | 'overlay'`), with `floating-sidebars` kept as an alias of
  `'overlay'` rather than a second boolean (no rules for both set).
- **Accessibility**: while pushed, the visible part of the content is `inert` and a click on it closes the sidebar,
  as the floating blocker does.

### 5.2 `<bc-grid>` and `<bc-grid-col>`

Noted on 2026-12-22, after moving every demo toolbar onto `<bc-grid>` (one `<bc-grid-col>` per control, all five
sizes, `p-1`, `align-content-end` for a checkbox beside a labeled field).

**Done in 3.28.0**: the gutter bugs (`no-gutter="false"` padding nothing, `.md\:col` alone padded), `gutter`
(`0`-`3`), `align`, `justify` and `fill` on `<bc-grid>`, the `align-self-*` classes (the "align self" section of
`flexbox.css` repeated `align-items-*`).

**`<bc-grid>`**

- **`cols`**: the same sizes for every child (`:cols="{ xl: 4, sm: 6, xs: 12 }"`), a column's own props winning.
- **The demo toolbars**: `gutter="1"` is done (2026-12-22, 90 toolbars); `align="end"` instead of `align-content-end`
  on checkbox columns would also stretch nothing but move every column, so check rows that mix fields of different
  heights first.

**`<bc-grid-col>`**

- **Responsive offsets**: `grid.css` has `sm:col-offset-*` etc., the component only `offset` (accept an object, or
  `offset-md`-style props).
- **`order`** (responsive), e.g. a control first on phones and last on desktops; needs `order-first`/`order-last`.
- **`align`**: `align-self` for one column, with the `align-self-*` classes.
- **`span="auto"`**: as wide as the content, what `fixed` does under a less obvious name.
- **Hidden per size** (`hidden-xs`-style), to drop a column on phones.
- **`xxl` (≥ 1400px)** (noted 2026-12-24): nothing above `xl` (1200px) today, so a 1280px laptop and a 2560px monitor get
  the same layout (Bootstrap 5 added `xxl` at 1400px, Tailwind goes to `2xl` at 1536px). Additive, nothing breaks:
  the `xxl\:col-*` / offset classes in `grid.css`, the `xxl:` variants in `responsive.css`, an `xxl` prop on
  `<bc-grid-col>`, the grid page (its breakpoints table, the demo's size dropdowns, the generated code), the docs
  tables, types and web-types. Keep today's five values (Bootstrap's 576 / 768 / 992 / 1200px); moving to other ones
  (e.g. Material 3's 600 / 840) would re-lay-out every app.

**Done (2026-12-23)**: the flex utilities (`justify-self-*`, `order-first`/`order-last`, `place-items-*`,
`place-content-*`) and the first responsive utilities (`responsive.css`: `{size}:hidden|block|flex`,
`{size}:flex-row|flex-column`, `{size}:text-left|center|right`, `{size}:mt-*|mb-*`); more only when there is a use.

**Order**: responsive offsets, `order` and `align` on columns (`order-first`/`order-last` exist now). Changes to the grid
reach every app using it: keep today's defaults and list them in the release notes.

