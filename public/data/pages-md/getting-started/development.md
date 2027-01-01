This page is for developing and maintaining the library itself. It covers the workflow for adding or changing a component, and the <code>npm run</code> commands we built for it: a scaffolder for new components, generators for the TypeScript and IDE types, a check that keeps the documentation in sync with the components, and the build steps behind this website. All commands run from the repository root, after <code>npm install</code>. Contributions follow the <a href="/about/code-of-conduct" v-link>code of conduct</a> and are released under the library's <a href="/about/license" v-link>MIT license</a>.

The repository holds three things: the component library in <code>src/bcq-ui/</code> (its entry is <code>src/lib.js</code>, the published npm bundle is built into <code>lib/</code>), this documentation website (everything else in <code>src/</code>, using the library sources directly) and the <a href="/getting-started/project-configurator" v-link>project scaffolder</a> in <code>create-becquerel/</code>, a separate npm package. Changes in <code>src/bcq-ui/</code> affect the published library, all other changes only this website.

## Workflow

1. Start the website with <code>npm run dev</code>. It uses the unbundled library sources, so changes in <code>src/bcq-ui/</code> show up immediately.
2. For a new component, run <code>npm run bcq:create</code>. It creates the component, its demo page, documentation files and thumbnail, and registers them everywhere they need to be (see below).
3. Do the manual steps the scaffolder prints: pick an icon for the page in <code>src/helpers/router.js</code>, document the props, slots, events and methods in <code>public/data/pages/&lt;category&gt;/&lt;name&gt;.json</code>, describe the component in <code>public/data/pages-md/&lt;category&gt;/&lt;name&gt;.md</code>, build a demo in <code>src/pages/&lt;category&gt;/&lt;name&gt;.vue</code> and extend the generated runnable example <code>public/examples/&lt;category&gt;/&lt;name&gt;.vue</code> with the component's main props, slots and events: visitors open it in StackBlitz from the icon next to the page in the sidebar.
4. Register every Becquerel UI component and directive the component's template uses in its own <code>components</code> and <code>directives</code> options (import the <code>.vue</code> file, e.g. <code>import BcIcon from '../icon/icon.vue'</code>, and directives from <code>src/bcq-ui/directives/</code>). Apps that import components by name or through the resolver have nothing registered globally, so a component relying on <code>app.use(BcqUi)</code> would break there; <code>npm run build:bundle</code> fails until every registration is in place (see <code>npm run bcq:registrations</code> below).
5. Run <code>npm run bcq:docs-check</code> to compare the documentation tables with the component, and let it fix what it can.
6. Run <code>npm run dev:bundle</code> and check the demo again, this time running on the built npm bundle instead of the sources.
7. Add an entry to the changelog in <code>public/data/components-md/CHANGELOG.md</code> (the root <code>CHANGELOG.md</code> is a copy, overwritten by the build).
8. Run <code>npm run build</code> and make sure it succeeds, but leave <code>lib/</code> out of your pull request: the maintainers rebuild and commit it after merging, so pull requests don't conflict there. <code>git restore lib &amp;&amp; git clean -fd lib</code> undoes what the build changed in it.

## Running the website

<code>npm run dev</code> starts the Vite dev server with hot reload for this website, running on the library sources (<code>src/lib.js</code>).

<code>npm run dev:bundle</code> builds the npm bundle (<code>npm run build:bundle</code>), then starts the dev server with the website running on the bundled files from <code>lib/</code> instead of the sources: its JavaScript, CSS and <code>variables.css</code>. Every page should look and work exactly as with <code>npm run dev</code>; any difference is a bundling bug. Prefix it with <code>BCQ_BUNDLE=full</code> to test the readable files instead of the minified ones.

<code>npm run preview</code> serves the production build from <code>dist/</code> locally. Run <code>npm run build</code> first.

## Building

<code>npm run build</code> is the one full build. It copies the changelog (<code>npm run bcq:changelog</code>), turns it into <code>public/data/release-notes.json</code> and the RSS feed (<code>npm run bcq:release-notes</code>), writes the About pages (<code>npm run bcq:about</code>), copies the CSS variables (<code>npm run bcq:variables</code>), builds the website into <code>dist/</code> (including <code>sitemap.xml</code>), writes <code>dist/llms.txt</code> (<code>npm run bcq:llms</code>) and the pre-rendered pages (<code>npm run bcq:ssr</code>), and finally builds the npm bundle (<code>npm run build:bundle</code>).

<code>npm run build:bundle</code> builds only the library, for a quick rebuild after changing something in <code>src/bcq-ui/</code>. It empties <code>lib/</code> and fills it with:

- <code>bcq-ui.js</code> and <code>bcq-ui.min.js</code>: the library as an ES module, readable and minified; <code>vue</code> and <code>@mdi/font</code> stay external
- <code>bcq-ui.css</code> and <code>bcq-ui.min.css</code>: the library styles, readable and minified
- <code>variables.css</code>: the CSS variables (colors, fonts, etc.), which users copy, customize and import before the library styles; they are deliberately not part of the bundled CSS
- <code>bcq-ui.d.ts</code>, <code>bcq-ui.min.d.ts</code> and <code>bcq-ui-components.d.ts</code>: the TypeScript types (<code>npm run bcq:types</code>)
- <code>web-types.json</code>: component and directive descriptions for JetBrains IDEs (<code>npm run bcq:web-types</code>)
- <code>resolver.js</code> and <code>resolver.d.ts</code>: the resolver for <code>unplugin-vue-components</code>, so apps import only the components and directives their templates use (<code>npm run bcq:resolver</code>)
- <code>phone-countries.js</code> and <code>phone-countries.d.ts</code>: the optional country data for <code>&lt;bc-phone-input&gt;</code>
- <code>model-viewer-engine.js</code> and <code>model-viewer-engine.d.ts</code>: the optional 3D engine for <code>&lt;bc-model-viewer&gt;</code>, which needs <code>three</code>
- <code>ai/</code>: the reference for AI coding assistants (<code>npm run bcq:ai-docs</code>)

Before building, it checks the components' local registrations (<code>npm run bcq:registrations</code>) and stops if one is missing. Last, it brings the <code>create becquerel</code> project template in <code>create-becquerel/template/</code> in line with the library: its Becquerel UI version and its copy of <code>variables.css</code>.

Every file in <code>lib/</code> starts with a header holding the library name, version and license, taken from <code>package.json</code>, so rebuild after changing the version.
## Tools

### Scaffolding a component: <code>npm run bcq:create</code>

Asks for a category (<code>content</code>, <code>ui</code> or <code>forms</code>, picked with the arrow keys), a name in SentenceCase, e.g. <code>DatePicker</code> (it refuses names that already exist), and one or two tags from <code>src/helpers/page-tags.js</code>, the first of which decides the page's branch in the sidebar (e.g. Form Inputs, Pickers). It then creates the component folder in <code>src/bcq-ui/components/</code>, the demo page, the documentation markdown, the page metadata, the code snippet and a minimal runnable example from the templates in <code>bcq-cli/templates/</code>, and a random thumbnail for social media previews. It also registers the new files: the component export in <code>src/bcq-ui/components/index.js</code>, the page route in <code>src/helpers/router.js</code>, its metadata in <code>src/helpers/meta.js</code> and its URL in <code>sitemap.json</code>, each inserted alphabetically. At the end it prints the remaining manual steps (see the workflow above).

### Checking the documentation: <code>npm run bcq:docs-check</code>

Compares the props, events, slots and methods tables in <code>public/data/pages/**.json</code> with the components themselves and lists every difference per component: missing or misspelled props, wrong types, <code>required</code> flags or defaults, <code>v-model</code> props without their <code>update:</code> event, undocumented events and slots, <a href="/api/event-bus" v-link>event bus</a> events the component listens to or emits that its events table doesn't list, documented methods that don't exist, documentation blocks missing one of the four sections (props, slots, events, methods; empty ones are written as <code>{}</code>), and components without documentation. It also lists pages of the content, ui, forms and directives sections without tags in their metadata, and tags that <code>src/helpers/page-tags.js</code> doesn't know. It reads props from mixins too, events from <code>emits</code> and <code>$emit()</code> calls, event bus events from <code>getEmitter().on/emit/off()</code> calls with a written-out name, and slots from <code>&lt;slot&gt;</code> elements and <code>$slots</code> references. Descriptions and demo pages are not checked. In an interactive terminal it then asks whether to fix what it can (the default answer is no).

<code>npm run bcq:docs-fix</code> runs the same check and fixes without asking: it renames misspelled prop rows (keeping their descriptions), corrects types, <code>required</code> flags and defaults, adds rows for undocumented props, events and slots, with an empty description to fill in, and adds missing sections as <code>{}</code>. Findings marked "manual", such as documented events or slots that don't exist or missing event bus rows (their payload can't be guessed), are never changed automatically. The JSON is edited as text, so its formatting is kept; review the changes with <code>git diff</code> before committing.

### Local registrations: <code>npm run bcq:registrations</code>

Reads the template of every component and lists each <code>&lt;bc-*&gt;</code> component and <code>v-*</code> directive it uses without registering it in its own <code>components</code> or <code>directives</code> options. The bundle can be tree-shaken, and apps that import components by name or through the resolver register nothing globally, so such a component would fail there while working everywhere on this website (which uses <code>app.use(BcqUi)</code>). Runs first in <code>npm run build:bundle</code>, which it stops on a missing registration.

### Importing in Node: <code>npm run bcq:import-check</code>

Imports both bundles and the 3D engine in Node, where there is no <code>document</code> or <code>window</code>. Code that uses them while a file loads, instead of in <code>mounted</code> or a directive hook, would crash every server-rendered app at the import. Runs near the end of <code>npm run build:bundle</code>, which it stops on a crash.

### Phone numbering data: <code>npm run bcq:phone-data</code>

Updates <code>src/bcq-ui/data/phone-countries.js</code>, the optional dial codes, lengths and digit groups for <code>&lt;bc-phone-input&gt;</code> (exported as <code>bcq-ui/phone-countries</code>, in no bundle), from Google's libphonenumber. It needs the internet and isn't part of any build: run it now and then, look at the diff and commit it.

### The resolver: <code>npm run bcq:resolver</code>

Writes <code>lib/resolver.js</code> (and its types), exported as <code>@martin.ivanov.brandcompete/bcq-ui/resolver</code>: a resolver for <code>unplugin-vue-components</code> that turns <code>&lt;bc-*&gt;</code> tags and <code>v-*</code> directives into named imports from the package. Its lists of component and directive names come from <code>src/bcq-ui/components/index.js</code> and <code>src/bcq-ui/directives/index.js</code>, so it never claims an app's own components. Runs at the end of <code>npm run build:bundle</code>.

### The AI reference: <code>npm run bcq:ai-docs</code>

Writes <code>lib/ai/</code>, a reference for AI coding assistants in the apps using the library: <code>README.md</code> (the setup and conventions from <code>bcq-cli/templates/ai-readme.md</code>, the common colors, variants and sizes from <code>src/helpers/config.js</code>, and an index of every page), one markdown file per component, layout and directive page (its description, the props, events, slots and methods tables of each component on it, and its runnable example; directives as <code>v-&lt;name&gt;.md</code>), and <code>utility-css-classes.md</code>, every utility class read from <code>src/bcq-ui/styles/</code>. Everything comes from the documentation of this website, so keep the tables complete (<code>npm run bcq:docs-check</code>). Projects created with <code>create becquerel</code> point their assistant at it through <code>AGENTS.md</code> (see <a href="/getting-started/ai-assistants" v-link>AI Coding Assistants</a>). Runs at the end of <code>npm run build:bundle</code>.

### TypeScript types: <code>npm run bcq:types</code>

Generates <code>src/bcq-ui-components.d.ts</code> from the <code>name</code>, <code>props</code> and <code>emits</code> of every component (including those of their mixins). It adds the components to Vue's <code>GlobalComponents</code> and declares the named exports of every component and directive, so editors autocomplete and type-check <code>&lt;bc-*&gt;</code> tags and their props and events in templates. New components need nothing extra as long as they use the usual Options API shape. Runs as part of <code>npm run build:bundle</code>; never edit the generated file by hand.

### JetBrains IDE support: <code>npm run bcq:web-types</code>

Generates <code>lib/web-types.json</code> in the <a href="https://github.com/JetBrains/web-types" target="_blank" rel="noopener">web-types</a> format, referenced by the <code>web-types</code> field in <code>package.json</code>. WebStorm, PhpStorm and IntelliJ can't see components registered with <code>app.use(BcqUi)</code> and only use the TypeScript types with the Vue Language Server, so without this file they report <code>&lt;bc-*&gt;</code> tags as unknown HTML. With it they autocomplete the components with their props, events and slots, and the <code>v-*</code> directives, and show their documentation on hover. The props, events and slots come from the components (read like the documentation check does), their descriptions from the documentation tables, and each component's description and link from its page on this website. Runs at the end of <code>npm run build:bundle</code>.

### Thumbnails: <code>npm run bcq:thumbnail -- &lt;kebab-name&gt; [--force]</code>

Draws a random 1200x630 PNG (the size used for social media previews) of geometric shapes in the brand colors on a dark background and saves it as <code>public/images/thumbnails/&lt;kebab-name&gt;.png</code>. It refuses to overwrite an existing thumbnail unless <code>--force</code> is given, so run it with <code>--force</code> until you like the result. Already part of <code>npm run bcq:create</code>. The random image is a placeholder until the demo is done.

### Demo screenshots: <code>npm run bcq:screenshot --&lt;kebab-name&gt;</code>

Replaces a page's thumbnail with a picture of the page: its title and its first demo card, in the dark theme, on the brand background. It starts this website and Google Chrome in the background (set <code>CHROME_PATH</code> if Chrome isn't found), so it needs Chrome installed. Run it once a new demo is done, e.g. <code>npm run bcq:screenshot --range-slider</code> (several pages: <code>--range-slider --slider</code>), or with <code>--all</code> for every component and directive page after a visual change across the library. The page names also work without the dashes (<code>npm run bcq:screenshot range-slider</code>). Pages without a demo card keep their random image, or get one if they have none. It isn't part of the build, so the images only change when you decide to.

### Copies: <code>npm run bcq:changelog</code>, <code>npm run bcq:release-notes</code>, <code>npm run bcq:about</code> and <code>npm run bcq:variables</code>

<code>npm run bcq:changelog</code> copies <code>public/data/components-md/CHANGELOG.md</code>, the changelog shown in the <a href="/getting-started/release-notes" v-link>release notes</a>, over the root <code>CHANGELOG.md</code>. <code>npm run bcq:release-notes</code> turns that changelog into <code>public/data/release-notes.json</code>, one entry per version, which the release notes and the home page show, and into <code>public/changelog.rss</code>, the <a href="/changelog.rss" target="_blank" rel="noopener">RSS feed</a> of the newest versions; the dev server rewrites it whenever the changelog changes. <code>npm run bcq:about</code> copies the root <code>CODE_OF_CONDUCT.md</code>, <code>SECURITY.md</code> and <code>LICENSE</code> into the <a href="/about/code-of-conduct" v-link>code of conduct</a>, <a href="/about/security" v-link>security</a> and <a href="/about/license" v-link>license</a> pages and writes <code>public/data/contributors.json</code>, the <a href="/about/contributors" v-link>contributors</a> from the git history (without git, as in the Docker build, the committed file stays). <code>npm run bcq:variables</code> copies <code>src/bcq-ui/styles/variables.css</code> to <code>public/code/variables.css</code>, so this website always shows the current CSS variables. Edit only the originals; the copies are overwritten at the start of <code>npm run build</code>.

### Search engines and LLMs: <code>npm run bcq:ssr</code> and <code>npm run bcq:llms</code>

<code>npm run bcq:ssr</code> writes a pre-rendered static HTML page for every route into <code>snapshots/</code> (copied into <code>dist/</code> by the build), for crawlers and social media previews: the page's text, documentation tables and code samples, related pages, breadcrumbs and structured data (JSON-LD), with dates taken from git. The pre-rendered content stays visible until the app has loaded and replaced it. The build fails if a page can't be rendered.

<code>npm run bcq:llms</code> writes <code>dist/llms.txt</code>, a summary of the documentation in <code>public/data/pages-md/</code> for LLMs and AI assistants. Both run as part of <code>npm run build</code>.
