# Becquerel UI 3.41.0: reference for AI coding assistants

Becquerel UI (`@martin.ivanov.brandcompete/bcq-ui`) is a Vue 3 component library: 171 components
(`<bc-*>`), 13 directives (`v-*`) and utility CSS classes. This folder is generated from the docs site
(https://bcq-ui.brandcompete.com/) for the installed version, so it matches the code in this package. Read this file first, then the file of
each component you use: it lists the props, events, slots and methods and ends with a runnable example.

## Setup

Projects are created with `npm create becquerel@latest` (`--nuxt` for Nuxt), the only supported way to install the
library: it writes the whole setup (`src/main.js`, in Nuxt `app/plugins/bcq-ui.js`). Keep that setup, and don't add the
library to a project by hand; if a project doesn't have it, suggest creating one with the command.

- `variables.css` (theme colors, fonts) is the project's own copy: customize it there. It is imported **before** the
  library's `style.css`.
- The library needs the global `RecycleScroller` component (used by `<bc-dropdown>` and `<bc-data-table>`), which the
  setup registers.
- Its components talk over an event bus, `this.$emitter` (`on`, `off`, `emit`; the event names are in
  `event-bus.md`), which `app.use(BcqUi)` creates unless the app set one. Apps without `app.use(BcqUi)` create it
  themselves: `app.config.globalProperties.$emitter = createEmitter()` (`import { createEmitter } from
  '@martin.ivanov.brandcompete/bcq-ui'`).
- `this.$bcq` (created by `app.use(BcqUi)`, else `createBcqApi(app)`) shows the app-wide components in one line:
  `snackbar('Saved')`, `notify({ title, text })`, `loading(true)`/`loading(false)`, `confetti({ source: $event })`, `await alert('Saved')`, `await confirm('Delete?')`
  (true/false), `await prompt({ title, value })` (text or null). Each needs its component rendered once in `App.vue`:
  `<bc-snackbar />`, `<bc-notification />`, `<bc-loading-overlay event-bus />`, `<bc-confetti />`, `<bc-confirm-dialog />`
  (`messages-and-dialogs.md`). Prefer `alert()`/`confirm()`/`prompt()` over writing a dialog for a message, a yes/no question or a single value.
- Composition API: `const bcq = useBcq()` and `const emitter = useEmitter()` (`import { useBcq, useEmitter } from
  '@martin.ivanov.brandcompete/bcq-ui'`) return `this.$bcq` and `this.$emitter`. Call them at the top of `<script setup>`,
  not in handlers or after an `await`. The examples in this folder use the Options API: their templates work as they
  are, translate the script if the project uses `<script setup>`.
- App-wide settings go to `app.use(BcqUi, { locale, ruleMessages, defaults: { '*': {...}, BcBtn: {...} } })` (or
  `app.use(BcqDefaults, ...)` with auto-import) instead of repeating a prop on every tag; translated `labels` there are
  merged under a tag's own (`global-defaults.md`).
- Brand colors: `createTheme({ primary: '#3366ff', brand: '#ff6a00' })` generates every variable of a color with
  readable text; apply it with `app.use(BcqUi, { theme })` or `applyTheme()`. New names (`brand`) work in every `color`
  prop (`theme-builder.md`).
- Dates are ISO strings (`'2026-12-18'`), times 24-hour strings (`'09:30'`). To show or read them as the pickers do,
  import the helpers instead of a date library: `formatDate`, `parseDate`, `localeFormat`, `formatTime`, `parseTime`,
  `toDate`, `toIso`, `addDays`, `addMonths`, `daysBetween`, `isoWeek` (`date-and-time-helpers.md`).
- By default (`--auto-import`) projects have no `app.use(BcqUi)`: `unplugin-vue-components` imports the components and
  directives the templates use, so don't import or register them yourself.

## The app

- Everything renders inside one `<bc-app :dark="true">` (the theme; light with `:dark="false"`). Page structure:
  `<bc-layout>` with the slots `header`, `sidebar-left`, `main`, `sidebar-right`, `footer` (see `layout.md`).
- App-wide singletons, rendered **once** in the root component and driven through `this.$emitter`:
  - `<bc-tooltip />`, needed by the `v-tooltip` directive (`bc-tooltip:show` / `bc-tooltip:hide`)
  - `<bc-snackbar />`: `this.$emitter.emit('bc-snackbar:message', { message, color, variant, autoCloseDelay })`
  - `<bc-context-menu />`: `this.$emitter.emit('bc-context-menu:show', { $event, items })`
  - `<bc-ajax-bar />`: `bc-ajax-bar:start` / `bc-ajax-bar:stop`, e.g. from axios interceptors

## Conventions

- Tags are kebab-case: `<bc-btn>`, `<bc-text-field>`, `<bc-data-table>`.
- Two-way bindings are named: `v-model:value`, `v-model:visible`, `v-model:checked`, `v-model:selected`, ...
  (the `v-model` rows of each component's props table). **Plain `v-model` does not work** with these components.
- Common props, with the same names and values everywhere:
  - `color`: `primary`, `secondary`, `danger`, `info`, `discovery`, `success`, `caution`
  - `variant`: `solid`, `soft`, `outline`, `ghost`
  - `size` / `font-size`: `3xs`, `2xs`, `xs`, `sm`, `base`, `md`, `lg`, `xl`, `2xl`, `3xl`, `4xl`, `5xl`, `6xl`, `7xl`, `8xl`
  - `roundness`: `none`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `full`, `circle`
  - `elevation`: `none`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl` ... `7xl`
  - `disabled`, `readonly`, `inert` (disabled without the disabled look)
- Icons are Material Design Icons by name, **without** the `mdi-` prefix: `icon="home"`, `icon-left="content-save"`
  (`icon-provider` switches to Font Awesome or Google icons).
- Texts for screen readers and built-in texts are translated through the `labels` prop: a partial object is merged
  over the English defaults (`:labels="{ dismiss: 'Schließen' }"`).
- Form fields take `rules` (`['required', { minLength: 3 }, value => value !== 'x' || 'Message']`) and `validate-on`;
  inside a `<bc-async-form>` they are checked on submit (see `async-form.md`).
- Layout, spacing and typography come from the library's own utility classes (`p-2`, `mb-4`, `flex`,
  `align-items-center`, `text-sm`, `font-semibold`, `col-6`, ...). It is **not Tailwind**: use only the classes listed
  in `utility-css-classes.md`. Colors come from the `bg-<color>-<variant>` classes and the CSS variables in
  `variables.css`.
- Class lists can be arrays: `:class="['p-2', 'text-center']"`.

## Components and directives

### Layout and content

- [App Component](app.md) `bc-app`: The `app` component is required for all applications built with BCQ.
- [Auto Grid](auto-grid.md) `bc-auto-grid`: Our `auto-grid` fits as many equal columns as the width allows, using CSS grid: you set how narrow an item may get with `min-item-width`, and the columns follow the space…
- [Brand Color](brand-color.md) `bc-brand-color`: A special renderless component that generates color schemes of 10 (or more) colors with lightness modifiers from a provided `hex` and `swatches` props, that can be used to brand…
- [Colors](colors.md): Colors play a crucial role in an application's usability and overall user experience.
- [Container](container.md) `bc-container`: The `container` is similar to the Vue special element component with a few handy props.
- [CSS Animations](css-animations.md): Animations are part of BCQ's utility css classes and you can check our skeleton-loader and loading-overlay components to see them in action.
- [CSS Variables](css-variables.md): The `variables.css` file (download here) centralizes most configurable style values used throughout the library.
- [Elevation and Shadows](elevation.md): Elevation and shadows play a key role in communicating hierarchy and depth in modern user interfaces.
- [Grid Layout](grid.md) `bc-grid`, `bc-grid-col`: Our grid system is based on 12-column layout with 6 screen sizes, each one with another 12 columns.
- [Heading](heading.md) `bc-heading`: The `heading` component provides a consistent way to render titles using the predefined typography treatments of our design system.
- [Highlight](highlight.md) `bc-highlight`: Marks the parts of a text that match a search, for search results, filtered lists, find-in-page and keyword spotting.
- [Layout Component](layout.md) `bc-layout`: The `layout` component provides a flexible foundation for building application page structures.
- [Lorem Ipsum](lorem-ipsum.md) `bc-lorem-ipsum`: Quick and easy to use lorem ipsum generator that can be used for component testing and wire-framing.
- [Navigator Online](navigator-online.md) `bc-navigator-online`: A renderless component that leverages the navigator.onLine property and browser `online`/`offline` events to track network connectivity status.
- [Reactive Style](reactive-style.md) `bc-reactive-style`: Our `reactive-style` component is an enhanced `style` tag that can be used directly in Vue templates allowing any rule, property or value to be reactive and respond to `data`,…
- [Table Layout](table-layout.md) `bc-table-layout`, `bc-table-layout-row`, `bc-table-layout-cell`: Our `table-layout` component, along with its `row` and `cell` sub-components renders tables with a few handy props, making use of the utility classes and several table-only…
- [Application Theme](theme.md): BCQ supports both light and dark themes, configured at the root application component - the app.
- [Typography](typography.md): Typography is essential for clear communication and visual hierarchy in applications.
- [Utility CSS Classes](utility-css-classes.md): Utility CSS classes provide a fast and consistent way to apply common styles across applications built with the library.

### UI components

- [Activity Heatmap](activity-heatmap.md) `bc-activity-heatmap`: The `activity-heatmap` component shows a value per day as a grid of colored squares, one column per week, like a contribution graph: commits, workouts, practice time or sales.
- [Ajax Bar](ajax-bar.md) `bc-ajax-bar`: The `ajax-bar` component is a thin line at the top or bottom of the page that shows activity while requests run, as on YouTube or GitHub.
- [Alert](alert.md) `bc-alert`: The `alert` component is used to convey important information to the user through the use contextual color and variant, similar to our empty and banner components, but more…
- [Ambient Image](ambient-image.md) `bc-ambient-image`: Our `ambient-image` is a component that can be used to add colored shadows to images.
- [Audio Player](audio-player.md) `bc-audio-player`: The `audio-player` component plays self-hosted audio files: music, podcasts, audiobooks or voice messages.
- [Avatar Group](avatar-group.md) `bc-avatar-group`: Avatar groups stack avatars together with overlapping edges and different configuration props.
- [Avatar](avatar.md) `bc-avatar`: The `avatar` component renders either text or image within a circular or tiled container.
- [Badge](badge.md) `bc-badge`: The `badge` component is a simple onscreen notification that can be added to virtually any suitable BCQ component as shown on the demo below.
- [Banner](banner.md) `bc-banner`: A banner component is a prominent UI element, similar to alert and empty used to display important messages, announcements, or status updates at the top or within a section of an…
- [Bottom Navigation](bottom-navigation.md) `bc-bottom-navigation`: The `bottom-navigation` component is the bar of three to five main destinations at the bottom of mobile apps.
- [Bottom Sheet](bottom-sheet.md) `bc-bottom-sheet`: The `bottom-sheet` component slides a panel up from the bottom of the screen, for actions, sharing, filters or details on mobile layouts.
- [Breadcrumbs](breadcrumbs.md) `bc-breadcrumbs`, `bc-breadcrumbs-item`: The `breadcrumbs` component (or "breadcrumb trail") is a type of secondary navigation scheme that reveals the user's location in a website or application.
- [Button Group](btn-group.md) `bc-btn-group`: A versatile component that supports both mutually exclusive and multi-select interaction patterns.
- [Button](btn.md) `bc-btn`: The `btn` component is just a normal HTML button on steroids, which is also used internally by our btn-group component.
- [Calendar](calendar.md) `bc-calendar`: The `calendar` component is an inline month view for picking a date, or with `range` a date range, bound with `v-model:value` as timezone-safe ISO strings (`'2026-12-02'`).
- [Card](card.md) `bc-card`, `bc-card-title`, `bc-card-text`, `bc-card-actions`: The `card` component is a versatile component that can be used for anything from a panel to a static image.
- [Carousel](carousel.md) `bc-carousel`, `bc-carousel-slide`: The `carousel` component shows its `<bc-carousel-slide>`s one at a time, or several side by side with `slides-per-view`, moving or fading between them.
- [Chart](chart.md) `bc-chart`: The chart component draws bar, line, area, pie, donut and gauge charts as SVG, with no charting library; for a small trend line inside text or a stat card, use the sparklines.
- [Chat Message](chat-message.md) `bc-chat-message`, `bc-chat-typing`: The `chat-message` component is one bubble of a chat or comment thread, for support widgets and AI assistants: received messages on the left, `sent` ones on the right.
- [Chip Group](chip-group.md) `bc-chip-group`: A set of chips to pick from, for filters above search results, tags, topics or a compact single choice such as a size.
- [Chip](chip.md) `bc-chip`: Chips are compact elements that represent an input, attribute, or action.
- [Chord Diagram](chord-diagram.md) `bc-chord-diagram`: The `chord-diagram` UI component draws the fingering of a chord as a sharp SVG at any size, from the shorthand guitarists use: `frets="x32010"` is a C major.
- [Circular Progress](circular-progress.md) `bc-circular-progress`: The `circular-progress` component is a ring version of the progressbar, for places too small for a bar: buttons, cards, list items or a loading overlay.
- [Code Block](code-block.md) `bc-code-block`: The `code-block` UI component shows source code with a copy button, line numbers, highlighted lines, a title and its language; long lines scroll or wrap.
- [Collapsible](collapsible.md) `bc-collapsible`, `bc-collapsible-item`: The `collapsible` is a lightweight container that may either stand alone or be connected to a larger surface, such as card that replaces the standard HTML5 `details` and…
- [Color Picker](color-picker.md) `bc-color-picker`: The `color-picker` component opens a panel for choosing a color.
- [Command Palette](command-palette.md) `bc-command-palette`: The `command-palette` component is a ⌘ K / Ctrl K search dialog for jumping to pages or running actions from the keyboard.
- [Context Menu](context-menu.md) `bc-context-menu`: Built on top of three other components - card, list and container, our context menu can be seamlessly integrated with any other component or HTMLElement and called via…
- [Copy Button](copy-btn.md) `bc-copy-btn`: The `copy-btn` component is a button that copies a text to the clipboard: a fixed string, the result of a function, or the value or text of another element on the page.
- [Countdown](countdown.md) `bc-countdown`: Shows the time left until a date, or counts down a number of seconds, for launches, sales, deadlines, session timeouts and "send again" buttons.
- [Data Table](data-table.md) `bc-data-table`: `bc-data-table` shows large datasets with sorting, search, column filters, row selection and expandable details.
- [Description List](description-list.md) `bc-description-list`: The `description-list` component shows labels and their values, as on the detail page of a customer, an order or a product.
- [Dialog Box](dialog-box.md) `bc-dialog-box`: The `dialog-box` component informs users about a specific task and may contain critical information, require decisions, or involve multiple tasks.
- [Diff Viewer](diff-viewer.md) `bc-diff-viewer`: Shows what changed between two texts or two objects, for audit logs, version histories and reviews before saving.
- [Divider](divider.md) `bc-divider`: A thin horizontal line, with padding on either side.
- [Empty](empty.md) `bc-empty`: Complementary component for displaying notifications about missing data, 404 pages, etc.
- [Floating Action Button (FAB)](fab.md) `bc-fab`: The `fab` component, a floating action button, is the page's main action as a round button in a corner of the screen, such as "New message" or "Add".
- [Flag](flag.md) `bc-flag`: The `flag` component is a quick and easy way to add beautiful flags to your projects.
- [Guitar Tuner](guitar-tuner.md) `bc-guitar-tuner`: The `guitar-tuner` UI component plays the notes of a guitar's strings, so you can tune to them by ear: press a string and it repeats until you press it again.
- [Icon](icon.md) `bc-icon`: The `icon` component renders a glyph from an icon font.
- [Image Compare](image-compare.md) `bc-image-compare`: The `image-compare` component shows two images on top of each other with a divider between them, for before and after photos, edits, redesigns or light and dark themes.
- [Image Cropper](image-cropper.md) `bc-image-cropper`: Cuts a photo to a fixed ratio or a free one, for avatars, covers and product images.
- [Image Loupe](image-loupe.md) `bc-image-loupe`: The `image-loupe` component turns the mouse cursor into a loupe over an image: it shows the same image enlarged, right where you point.
- [JSON Viewer](json-viewer.md) `bc-json-viewer`: Shows an object, an array or any other JSON value as a tree you can fold, for API responses, webhook payloads, log entries and settings.
- [Kbd](kbd.md) `bc-kbd`: You can use the `kbd` component to display a keyboard key.
- [KPI](kpi.md) `bc-kpi`: Our KPI component is a flexible UI element designed to display key performance indicators with rich visual context.
- [Lazy Image](lazy-image.md) `bc-lazy-image`: Extended HTML image tag with lazy loading and plenty of configuration options, used internally by our ambient-image component.
- [Lightbox](lightbox.md) `bc-lightbox`: The `lightbox` component shows images in full screen, over the page.
- [List](list.md) `bc-list`, `bc-list-item`, `bc-list-item-content`, `bc-list-item-content-sub-title`, `bc-list-item-content-title`, `bc-list-item-icon`: Lists present content in a way that makes it easy to identify a specific item in a collection.
- [Loading Overlay](loading-overlay.md) `bc-loading-overlay`: A loading indicator over the whole app, or with `contained` over one card, table or form while that part loads: placed inside the element (or teleported into a `target`), it…
- [Marquee](marquee.md) `bc-marquee`: The `marquee` component moves its content sideways (or up and down) in an endless loop, for logo clouds, tickers or rows of links.
- [Meter Group](meter-group.md) `bc-meter-group`, `bc-meter-group-item`: Our `meter-group` component displays scalar measurements within a known range.
- [3D Model Viewer](model-viewer.md) `bc-model-viewer`: The `model-viewer` component shows 3D models in the formats GLB, glTF, OBJ and STL, from a URL or from the visitor's own files, which never leave the browser.
- [Multiline Ellipsis](multiline-ellipsis.md) `bc-multiline-ellipsis`: A useful component for achieving multiline ellipsis (...) for long text with an option to set root element `tag` and `line-clamp` number.
- [Notification](notification.md) `bc-notification`: Notifications provide short, timely, and relevant information about your app, sent from anywhere through the event bus.
- [Number Ticker](number-ticker.md) `bc-number-ticker`: The `number-ticker` component animates a number to its value when it scrolls into view: counting up or down, or rolling each digit like an odometer.
- [Org Chart](org-chart.md) `bc-org-chart`: The `org-chart` component draws a hierarchy, such as a company's reporting lines, as boxes joined by lines, top down or left to right.
- [Pager](pager.md) `bc-pager`: The `pager` component is used to separate long sets of data so that it is easier for a user to consume information.
- [Parallax](parallax.md) `bc-parallax`, `bc-parallax-layer`: A section whose background moves slower than the page as you scroll, for hero areas, landing pages and section breaks.
- [Particles](particles.md) `bc-particles`, `$bcq`, `bc-confetti`: The `particles` component is a decorative canvas of soft dots drifting out of an element, now and then a faster burst with a ring, as behind the logo on the home page.
- [Pedalboard](pedalboard.md) `bc-pedalboard`, `bc-pedalboard-split`, `bc-stomp-box`: The `pedalboard` component lines up guitar effect pedals, amps and cabinets and connects them with patch cables, which can show the signal flowing; pedals can be dragged to…
- [Popover](popover.md) `bc-popover`: The `popover` component is a floating panel anchored to another element, for real content: text, forms, lists or pickers.
- [Pricing Table](pricing-table.md) `bc-pricing-table`, `bc-pricing-plan`: The `pricing-table` component compares plans side by side, as on a pricing page, and lets one of them stand out as the most popular.
- [Progressbar](progressbar.md) `bc-progressbar`: The `progressbar` component is used to convey data visually to users.
- [Pull to Refresh](pull-to-refresh.md) `bc-pull-to-refresh`: The `pull-to-refresh` component reloads its content when the user pulls it down at the top, as in mobile apps.
- [QR Code](qr-code.md) `bc-qr-code`: The `qr-code` UI component draws a QR code of a text, a URL, a Wi-Fi login or a phone number as a sharp SVG at any size.
- [Relative Time](relative-time.md) `bc-relative-time`: The `relative-time` component shows a time relative to now: "3 minutes ago", "yesterday", "in 2 weeks", in any language the browser knows (`Intl.RelativeTimeFormat`, no date…
- [Scratch Card](scratch-card.md) `bc-scratch-card`: The `scratch-card` UI component hides its content under a cover that is scratched off with the mouse or a finger, for prizes, discount codes and small games.
- [Scroll Progress](scroll-progress.md) `bc-scroll-progress`: The `scroll-progress` component is a thin bar showing how far a page has been read: the whole window, a scroll container, or only one element such as an article between its intro…
- [Scrollspy](scrollspy.md) `bc-scrollspy`: The `scrollspy` component is an "On this page" navigation: links to the sections of a page or scroll box, with the one being read highlighted as you scroll.
- [Secret](secret.md) `bc-secret`: The `secret` UI component hides a sensitive value, such as an API key, an IBAN or a salary, until someone asks to see it.
- [Skeleton Loader](skeleton-loader.md) `bc-skeleton-loader`: Loader showing skeleton view while data is being loaded to improve UX.
- [Snackbar](snackbar.md) `bc-snackbar`: A lightweight message with an action button which briefly displays at the bottom or top of the screen, sent from anywhere in the app through the event bus.
- [Sparklines](sparklines.md) `bc-sparklines`: The sparklines component draws a small, word-sized line chart of a series of numbers, for trends in stat cards, tables and dashboards; for pie, donut and bar charts with axes and…
- [Speed Dial](speed-dial.md) `bc-speed-dial`: `Speed Dial` is a compact UI component that reveals a set of related actions when triggered, typically by a floating button.
- [Split Button](split-btn.md) `bc-split-btn`: Our `split-button` is a Vue component that combines a primary action button with a secondary dropdown trigger.
- [Splitter](splitter.md) `bc-splitter`, `bc-splitter-pane`: The `splitter` component shows panes side by side, or stacked with `horizontal`, with gutters between them that resize the panes by dragging or with the arrow keys.
- [Status Dot](status-dot.md) `bc-status-dot`: The `status-dot` component is a small dot for presence or health: online, away, busy and offline, each with its own color and shape (busy has a bar, offline is hollow), or…
- [Stepper](stepper.md) `bc-stepper`, `bc-stepper-step`: The `stepper` component guides users through a process one step at a time: sign-ups, checkouts, setup wizards or long forms split into parts.
- [SVG Icon](svg-icon.md) `bc-svg-icon`: Our `svg-icon` is a lightweight component designed to render icons from SVG sprites efficiently.
- [SVG Map](svg-map.md) `bc-svg-map`: An interactive SVG map of countries, states or regions, with selection, zoom and values.
- [Swipeable List](swipeable-list.md) `bc-swipeable-list`, `bc-swipeable-list-item`: The `swipeable-list` component is a list whose items move aside when swiped left or right, each direction with its own event and its own actions: one or several, with a color,…
- [System Bar](system-bar.md) `bc-system-bar`: The `system-bar` component draws the chrome of a window or a phone for mockups, screenshots and prototypes: the macOS window bar with its traffic lights, a Windows title bar with…
- [Tabs](tabs.md) `bc-tabs`, `bc-tabs-panel`: A `tabs` component is a user interface element that organizes content into multiple sections, allowing users to switch between them without leaving the page.
- [Terminal](terminal.md) `bc-terminal`: The `terminal` component shows shell commands and their output in a terminal window, for install instructions, tutorials and landing pages.
- [Theme Toggle](theme-toggle.md) `bc-theme-toggle`: The `theme-toggle` component is a button switching between the light and the dark theme, its sun turning into a moon.
- [Timeline](timeline.md) `bc-timeline`: The `timeline` component lays out events in chronological order: milestones, statuses or activities with a date, a tagline and a text beside a bar of markers, round or square,…
- [Toolbar](toolbar.md) `bc-toolbar`, `bc-toolbar-actions`, `bc-toolbar-divider`, `bc-toolbar-icon`, `bc-toolbar-spacer`, `bc-toolbar-title`: The `toolbar` component is a bar with an icon, a title and actions, for the top of a page, a card or a list.
- [Tooltip](tooltip.md) `bc-tooltip`: Rich text tooltip, with support for color and variant, size, placement, manual dismissal and more, shown and hidden through the event bus.
- [Tour](tour.md) `bc-tour`: A guided tour, or product walkthrough, for onboarding users and introducing new features.
- [Treeview](treeview.md) `bc-treeview`: The `treeview` component shows nested data such as folders and files as a tree that opens and closes.
- [Video](vid.md) `bc-vid`: A component that makes easy the seamless embedding of videos from multiple sources such as YouTube, Vimeo, Facebook or self-hosted files.
- [Video Player](video-player.md) `bc-video-player`: The `video-player` component plays self-hosted videos with controls of its own: play/pause, skip back and forward, a seeker with chapter marks, time, volume, captions, a settings…
- [Watermark](watermark.md) `bc-watermark`: The `watermark` component repeats a text or a logo over content: "Confidential", "Draft", or the name of the person looking.

### Form elements

- [Async Form](async-form.md) `bc-async-form`: Async-form is an HTML form on steroids and works perfectly with the rest of the form elements included in BCQ.
- [Auth Form](auth-form.md) `bc-auth-form`: The `auth-form` component is a sign-in form: buttons for providers such as Google, GitHub or a passkey, and optional fields for a username (or email) and password.
- [Autocomplete](autocomplete.md) `bc-autocomplete`: The `autocomplete` component is a text field that suggests values while the user types.
- [Checkbox Group](checkbox-group.md) `bc-checkbox-group`: The `checkbox-group` component is the multiple choice counterpart of the radio group: a list of checkboxes built from `items`, whose checked values are one array in…
- [Checkbox](checkbox.md) `bc-checkbox`: The `checkbox` is a selection control component, similar to the switcher, allowing users to select a single option.
- [Chip Input](chip-input.md) `bc-chip-input`: The `chip-input` component collects a list of short values, such as tags, keywords or email addresses, and shows each one as a chip in front of a text field.
- [Chmod](chmod.md) `bc-chmod`: The `chmod` form component shows and sets the permissions of a file on Unix systems: read, write and execute for the owner, the group and others, as checkboxes or switchers.
- [Date Picker](date-picker.md) `bc-date-picker`: The `date-picker` component is a text field that opens a calendar in a popover, for a single date or with `range` a date range, bound with `v-model:value` as ISO strings.
- [Date Time Picker](date-time-picker.md) `bc-date-time-picker`: The `date-time-picker` component is a text field that opens a calendar and the time picker's clock (or columns) side by side, for one local date and time bound with…
- [Dropdown](dropdown.md) `bc-dropdown`: The `dropdown` component is used for collecting user provided information from a list of options, allowing single or multiple selection, filtering and much more.
- [Rich Text Editor (WYSIWYG)](editor.md) `bc-editor`: The `editor` form component is a rich text (WYSIWYG) editor without dependencies.
- [Fieldset](fieldset.md) `bc-fieldset`: The `fieldset` component groups related form fields into a section with a title, built on the native `<fieldset>` and `<legend>`, so screen readers announce the group by its name…
- [Inline Edit](inline-edit.md) `bc-inline-edit`: The `inline-edit` component shows a value as text and turns it into a field when clicked: Enter or leaving the field saves, Escape cancels.
- [Knob](knob.md) `bc-knob`: The `knob` component is a rotary control for values in a range, such as volume, gain or a thermostat.
- [Mention](mention.md) `bc-mention`: The `mention` component adds @mentions to a text field, single-line or `multiline`: typing the trigger opens a menu of names right at the caret, filtered as the user goes on…
- [Number Field](number-field.md) `bc-number-field`: `Number Field` is a form component for numbers: quantities, prices, percentages and measurements.
- [OTP Input](otp-input.md) `bc-otp-input`: The `otp-input` component is for one-time passwords and verification codes, such as the codes sent by SMS or email: one square text field per character, bound with `v-model:value`.
- [Phone Input](phone-input.md) `bc-phone-input`: The `phone-input` form component takes phone numbers from all over the world.
- [Radio Group](radio-group.md) `bc-radio-group`, `bc-radio`: A radio button is a graphical control element that allows the user to choose only one of a predefined set of mutually exclusive options.
- [Range Slider](range-slider.md) `bc-range-slider`: A customizable range slider component built on top of the native `input[type="range"]`, extended to support two thumbs for selecting value intervals.
- [Rating](rating.md) `bc-rating`: The rating component is a specialized but crucial piece in building user widgets.
- [Schema Form](schema-form.md) `bc-schema-form`: The `schema-form` component builds a whole form from data: an object of sections, each a fieldset, with fields keyed by name, their component, label, icon, width, default and…
- [Segmented Control](segmented-control.md) `bc-segmented-control`: `Segmented Control` is a form component for choosing one of a few options shown side by side: a time range, a view, an alignment or a plan.
- [Shortcut Input](shortcut-input.md) `bc-shortcut-input`: The `shortcut-input` form component records a key combination for keyboard settings: click the field (or press Enter on it) and press the keys, which are shown as keys while they…
- [Signature Pad](signature-pad.md) `bc-signature-pad`: The `signature-pad` form component is a pad to sign on with a mouse, a finger or a pen: the ink is smoothed, thins out on fast strokes and follows a pen's pressure.
- [Slider](slider.md) `bc-slider`: The `slider` component is regarded as a better visualization of the number input.
- [Switcher](switcher.md) `bc-switcher`: The `switcher` is an on/off selection control component, similar to the checkbox, allowing users to toggle a single option.
- [Text Field](text-field.md) `bc-text-field`: Our `bc-text-field component` is an HTML input/textarea on steroids, designed to handle almost any text-entry scenario with a single, consistent API.
- [Time Picker](time-picker.md) `bc-time-picker`: The `time-picker` component is a text field that opens a clock face, or scrollable columns for hours, minutes and optionally seconds with `view="columns"`, in a popover, bound…
- [Transfer](transfer.md) `bc-transfer`: The `transfer` component (also known as a dual listbox or pick list) shows two lists side by side and moves items from one to the other: check some and use the buttons, double…
- [Tree Select](tree-select.md) `bc-tree-select`: `Tree Select` is a form component for choosing from a hierarchy: a category, a location, a team member or a folder.
- [Upload](upload.md) `bc-upload`: The `upload` component picks files with a button or a drop zone they can be dragged onto (folders too) or pasted into, and lists them with image thumbnails or icons by type, as a…
- [Weekly Hours](weekly-hours.md) `bc-weekly-hours`: The `weekly-hours` component is a form field for hours that repeat every week: opening hours of a shop, a doctor's appointments, an employee's working hours.

### Directives

- [Aspect Ratio](v-aspect-ratio.md) `v-aspect-ratio`: The `v-aspect-ratio` directive can be used to fix any section to a specific aspect ratio regardless of the screen size.
- [Blur](v-blur.md) `v-blur`: A lightweight directive that partially hides UI elements by applying a configurable blur effect and adjustable opacity.
- [Click Outside](v-click-outside.md) `v-click-outside`: The `v-click-outside` directive calls a function when the user presses anywhere outside the element, the usual way to close your own menus, inline editors and panels.
- [Default Button](v-default-btn.md) `v-default-btn`: A useful directive for focusing a button, so the "Enter" and "Space" keystrokes are handled automatically.
- [Gradient Text](v-gradient-text.md) `v-gradient-text`: A directive for creating gradient texts by `tilt` (`0-360` degrees) and array of colors.
- [Intersect](v-intersect.md) `v-intersect`: The `v-intersect` directive utilizes the Intersection Observer API.
- [Liquid Glass](v-liquid-glass.md) `v-liquid-glass`: A Vue directive that applies Apple-style liquid glass to any element by rendering a translucent, frosted surface with dynamic blur and subtle light refraction.
- [Mask](v-mask.md) `v-mask`: The `v-mask` directive formats what users type into a plain `` (or the first input inside the element): `v-mask="'##.##.####'"` inserts the dots and skips characters that don't…
- [Resize](v-resize.md) `v-resize`: Our `v-resize` directive can be used to execute specific code on `window.resize` and can be applied to any element.
- [Ripple](v-ripple.md) `v-ripple`: Ripples are visual representations used to communicate the status of a component or interactive element.
- [Scroll Lock](v-scroll-lock.md) `v-scroll-lock`: This directive will help you prevent the `<body />` from scrolling when you have a modal opened.
- [Shortcut](v-shortcut.md) `v-shortcut`: The `v-shortcut` directive gives an element a keyboard shortcut: `v-shortcut="'mod+s'"` clicks a button, or focuses a field, and `mod` is ⌘ on macOS and Ctrl elsewhere.
- [Tooltip](v-tooltip.md) `v-tooltip`: The "tooltip", "infotip" or "hint" is a common graphical user interface element.

### API

- [Date and Time Helpers](date-and-time-helpers.md) `date and time helpers`: The functions the date, time and date-time pickers use to read and show their values, exported for your own code, so a date in a table or a summary looks exactly like the one in…
- [Event Bus](event-bus.md) `$emitter`: The event bus, `this.$emitter`, drives the library's app-wide components: you show a snackbar, a notification, a tooltip or a context menu by emitting an event, and dropdowns or…
- [Global Defaults](global-defaults.md) `app.use(BcqUi, options)`: The options of `app.use(BcqUi, options)` set the app's defaults once instead of on every tag: a `locale` for every calendar, picker and number field, validation `ruleMessages`,…
- [Messages and Dialogs](messages-and-dialogs.md) `$bcq`, `bc-confirm-dialog`: `this.$bcq` shows the app-wide components in one line: `snackbar('Saved')`, `notify({ title, text })`, `loading(true)`, `confetti()`, and the Promise-based `await…
- [Theme Builder](theme-builder.md) `theming`: `createTheme()` turns a few base colors into the 18 CSS variables each color has in `variables.css` (solid, soft, outline and ghost, light and dark), computed in OKLCH so the…
