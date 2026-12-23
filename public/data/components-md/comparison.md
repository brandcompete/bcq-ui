## Notes

1. **PrimeVue 5** is licensed under the [PrimeUI License](https://primeui.dev/licenses): free under its Community License for individuals, students, non-profits, non-commercial open source and organizations under all of its limits (less than $1M yearly revenue, fewer than 5 developers and 10 employees, less than $3M funding), otherwise a paid Commercial License per developer. It needs a license key. PrimeVue 4 is MIT.
2. The same app with eight components (button, text field, checkbox, select, date picker, dialog, tabs, card), measured as described below.
3. Quasar's own CLI builds SSR apps; a community module brings it to Nuxt.
4. Becquerel publishes `llms.txt` on this site and ships its reference for AI assistants inside the npm package (`lib/ai`), so it always matches the installed version; its [MCP server](/getting-started/mcp-server) answers from that installed reference and checks the templates an assistant writes. See [AI coding assistants](/getting-started/ai-assistants).

## Where Becquerel stands out

- **One package, one dependency**: 130+ components and 13 directives; the only runtime dependency is the `@mdi/font` icon font.
- **The smallest bundle** of the six in our test, mostly thanks to the JavaScript (66.7 KB gzipped, against 92.9 to 166.2 KB).
- **Accessibility built in**: WAI-ARIA patterns with a roving tabindex in composite widgets, live regions for alerts and snackbars, focus traps in dialogs and sheets, native inputs under custom-looking form controls.
- **Options API first**: the library and every example use the Options API, for teams that prefer it.
- **A fast start**: `npm create becquerel` sets up a project with the layout areas, auto-import and a git repository of your choice; the [project configurator](/getting-started/project-configurator) shows the commands.

## Where others are ahead

- **Server-side rendering**: Becquerel renders in the browser only; there is no Nuxt module yet. All five others document SSR.
- **Tests**: Becquerel has no automated test suite yet.
- **CSS size**: Becquerel's styles are one file with all utility classes (54.1 KB gzipped), not split per component. Naive UI and PrimeVue have no separate CSS at all.
- **Community and ecosystem**: the other five have far more users, contributors, themes and third-party resources.
- **Mobile and desktop apps**: only Quasar builds them from the same code.

## How we measured

On 2026-12-22, one Vite app per library, each with the same eight components and the library's own tree-shaken setup: Becquerel's named imports, Vuetify's `vite-plugin-vuetify`, PrimeVue's component imports with the Aura theme, Naive UI's named imports, Element Plus with `unplugin-vue-components` and its resolver, and Quasar with `@quasar/vite-plugin` (1.12.0, the last version for Vite 7). All were built with Vue 3.5 and Vite 7.3.8; the sizes are the gzipped JavaScript and CSS files, without fonts and icons. An app with only Vue weighs 25.3 KB, which the last column subtracts. Each library was its latest version on npm that day; licenses and dependencies are from the npm registry on the same day.
