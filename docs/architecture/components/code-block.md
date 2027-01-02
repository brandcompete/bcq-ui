# `<bc-code-block>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-code-block>` (ui): the library has no highlighter and depends on none; the app passes `highlighter(code, language)`, returning HTML or a Promise of it. The prop's type is `[Function]`, an array, on purpose: `withAppDefaults()` leaves `Function` props alone, and the highlighter should be settable once in the app's defaults. `highlight()` runs in `created`, so server-rendered pages are highlighted too (with a synchronous highlighter); late answers for older code are dropped (`run`), and a throw or rejection (highlight.js throws on unknown languages) shows the plain code and emits `highlight-error`.

`lines.js`: the HTML is cut into lines for the numbers and `highlight-lines`; elements reaching over several lines are closed and opened again on each (`splitLines()`), and Shiki's own `<pre><code>` is taken off (`innerCode()`). The line numbers are generated content, so they are never selected or copied. The HTML goes in through `v-html`: escaping is the highlighter's job (documented); without one `escapeHtml()` does it.

Colors: `--code-block-*` in `variables.css` for the class names of highlight.js (`hljs-*`) and Prism (`.token.*`), picked per theme in one place in the `<style>`; Shiki brings inline colors, and with two themes and `defaultColor: false` its `--shiki-light`/`--shiki-dark` follow the app's theme.

The demo page runs all three, picked in a dropdown (`src/helpers/highlighters/`, devDependencies of the docs site); its "setup" sample is the chosen file itself (`?raw`), so write those files to be read by visitors. `Prism.manual` has to be set, or Prism highlights every `language-*` block of the site, and its language files need the global `Prism`.

Every code sample of the docs site is one, see "Code samples" in `docs/architecture/docs-site.md`.
