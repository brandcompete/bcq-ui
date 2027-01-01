## Notes

1. **PrimeVue 5** is licensed under the [PrimeUI License](https://primeui.dev/licenses). Its Community License is free for individuals and for organizations under all of its limits (among them less than $1M yearly revenue, fewer than 5 developers and fewer than 10 employees), and is renewed every year; others need a paid Commercial License per developer. Both come with a license key. PrimeVue 4 is MIT.
2. Counted the same way for all: the components each package describes for code editors (its `web-types.json`), including parts such as a card's title. Without the parts, a component whose name extends another one's (`VCardTitle`, `VCard`) isn't counted, and all transitions of a library count as one. That goes by the names only, and libraries split and name their components differently, so both rows show the order of magnitude, not who offers more.
3. Quasar's own CLI builds SSR apps; a community module brings Quasar to Nuxt.
4. The MCP servers are the libraries' own; community servers aren't counted.

## Where Becquerel stands out

- **One dependency**: 130+ components and 13 directives, and the only runtime dependency is the `@mdi/font` icon font.
- **Help for AI assistants that matches your version**: the reference ships inside the npm package (`lib/ai`), and the [MCP server](/getting-started/mcp-server) answers from it and checks the templates an assistant writes. Quasar's server also reads the installed version. See [AI coding assistants](/getting-started/ai-assistants).
- **Accessibility built in**: WAI-ARIA patterns with a single Tab stop in composite widgets, live regions for alerts and snackbars, focus traps in dialogs and sheets, native inputs under custom-looking form controls.
- **Options API first**: the library and every example use the Options API, for teams that prefer it.
- **A fast start**: `npm create becquerel` sets up a Vite or [Nuxt](/getting-started/ssr-and-nuxt) project with the layout areas and auto-import; the [project configurator](/getting-started/project-configurator) shows the commands.

## Where others are ahead

- **Size**: as a complete library, Quasar, Element Plus and Vuetify are smaller than Becquerel.
- **CSS**: Becquerel's styles are one file with all utility classes (70.4 KB gzipped), which every app loads in full. Vuetify and Element Plus split theirs per component.
- **Server-side rendering**: Becquerel supports it since version 3.40.0; the others have had it for much longer. Vuetify, PrimeVue and Element Plus have a Nuxt module, Becquerel a starter project and a guide.
- **Tests**: Becquerel has no automated test suite yet.
- **Community and ecosystem**: the other five have far more users, contributors, themes and third-party resources.
- **Mobile and desktop apps**: only Quasar builds them from the same code.

## How we measured

On 2027-01-01, with the latest version of each library on npm that day, and for Becquerel the version this page was published with. Licenses, dependencies and component counts come from the npm packages, the rest from the libraries' documentation.

The sizes are those of the ready-made minified browser files inside each package, compressed with gzip (level 9, 1 KB = 1000 bytes): all components, without Vue, icon fonts and Becquerel's optional extras (the 3D engine and the phone number data). PrimeVue's includes its Aura theme, without which it has no styles.

**Your app will be smaller**: all six libraries let the bundler leave out the JavaScript of components you don't use, so the complete size is an upper limit, not what visitors download. How much is left depends on the components you pick.
