# Changelog

## [3.41.0] - 2026-12-29

* bc-auth-form: new component, a sign-in form with provider buttons (Google, GitHub, Microsoft, passkeys, your own) and optional username and password fields; sign up and password reset modes, passwordless sign-in, and functions returning a Promise that show the loading state and errors
* bc-json-viewer: new component, any JSON value as a tree that folds, with search, line numbers, a copy button per row, long lists in steps, a value slot and full keyboard control
* bc-diff-viewer: new component, the changes between two texts or objects, side by side or in one column, with changed words marked and unchanged lines folded
* bc-countdown: new component, the time left until a date or of a number of seconds, as boxes, a clock or text, with unit names in the visitor's language, pause and restart, and a slot for your own look
* bc-image-cropper: new component, cuts an image to a fixed or free ratio with zoom, rotate, straighten and mirror, by mouse, touch or keyboard; gives a file (also for bc-upload), a download or the crop as numbers to save and restore
* bc-phone-input: new component, international phone numbers with a searchable country list, grouping as you type and the country recognized from the dial code; gives the whole number (+4915123456789), refuses impossible lengths, and works with form validation. The country data is a separate import (bcq-ui/phone-countries) or your own
* bc-chmod: new component, shows and sets unix file permissions with checkboxes or switchers, an octal field and the symbolic form; setuid, setgid and sticky, a read-only view, the chmod command to copy, and form validation
* bc-chord-diagram: new component, chord diagrams for guitar (6, 7 or 8 strings), ukulele, bass and other fretted instruments from shorthand (frets="x32010"), with finger numbers, barres, positions up the neck, string names, horizontal and left-handed layouts, a play button that strums the chord without audio files (playable), and download as PNG, JPEG or SVG
* bc-guitar-tuner: new component, plays the notes of a guitar's strings to tune by ear, each repeated until stopped; 37 presets for 4 to 12 strings (standard, drop D, DADGAD, open C, 7-, 8-, 9- and 12-string guitars, bass, ukulele, banjo) and your own, an adjustable A4, and no audio files
* bc-secret: new component, a sensitive value (API key, IBAN, salary) hidden until someone asks to see it, with a few characters left readable, hiding again after a while, a copy button and values loaded only on demand
* bc-code-block: new component, source code with a copy button, line numbers, highlighted lines, a title and wrapping; the app passes the highlighter (highlight.js, Shiki, Prism), light and dark colors for highlight.js and Prism are included
* bc-scratch-card: new component, content under a cover that is scratched off by mouse or touch, for prizes and discount codes; a theme color and text or an image as the cover, events to load the prize and celebrate, and a reveal button for the keyboard and screen readers
* bc-model-viewer: new component, shows 3D models (GLB, glTF, OBJ, STL) from a URL or the visitor's own files; free rotation by mouse, touch or keyboard, set views, wireframe, grid, axes, full screen and image export. The 3D engine is a separate import (bcq-ui/model-viewer-engine) and needs three in your project
* bc-scrollspy: new component, an "On this page" navigation that highlights the section being read; lists the headings of a page or scroll box, or your own items, and scrolls to a section on click
* bc-weekly-hours: new component, a form field for opening or working hours per weekday, with several times a day, copying to other days and checks for overlaps; a read-only view shows "Open now, closes at 18:00" in any time zone
* bc-description-list: new component, labels and values for detail pages, in one or more columns; links, copy buttons, values edited in place and a slot per item
* bc-image-loupe: new component, turns the cursor into a loupe over an image; zoom, size and shape, a larger file for the loupe (zoom-src), also by touch and keyboard
* bc-lightbox: new component, a fullscreen image gallery with swiping, zoom (pinch, double tap, wheel, keyboard), an optional loupe, thumbnails, captions and download; a slot for videos and other content
* bc-lazy-image: images larger than the screen or partly cut off now load too, a changed src loads again (also in bc-avatar), and the spinner stays until the image is there. Images start loading 200px before they are visible (options); width alone keeps the aspect-ratio. New: alt
* bc-ambient-image: its blurred background no longer loads the image before it is scrolled into view. New: alt
* bc-carousel: cancelSwipe() gives up a swipe that has begun; auto-height (also in swipeable bc-tabs) no longer causes "ResizeObserver loop" notices
* bc-layout: an expanded sidebar's toggle is now an X (close) icon; the hidden backdrop of the floating sidebars no longer keeps components on the page from stopping the page's scrolling on touch screens
* bc-chart, bc-sparklines: exported PNG and SVG files have the theme's background, so charts from the dark theme stay visible on a white page; pass 'transparent' as the background for the former look. Narrow bar, line and area charts leave out labels instead of cutting them to a letter or two
* bc-schema-form: the focus also goes to fields like bc-weekly-hours when their closed section opens on an error, reset keeps the defaults of a schema set later, and when with only a field counts objects without values as empty
* bc-text-field: masked values are also rendered on the server
* bc-treeview: folders open and close with a short animation, also in bc-tree-select; turn it off with :animated="false"
* bc-data-table: long texts now wrap and rows are as high as their content, also with virtual scrolling (columns up to max-column-width, 320px); :wrap-text="false" brings back rows of one height. Select rows with Shift+click or by dragging over the checkboxes, or only one with selectable-rows="single". New: keyboard navigation, a loading state, a totals row (aggregate), columns stuck to either edge (sticky), pinned columns, column widths in the headers, an expand-all button, an empty slot, exportCsv(), storage-key, which remembers the visible columns, and a server-side mode: load gets the rows from your API, page by page or while scrolling
* bc-grid: cols sets the size of every column at once, also per screen size
* bc-grid-col: new xxl size (from 1400px), order, align, hide-on and span="auto"; offset can differ per screen size. xs="7" columns no longer stretch on phones
* bc-checkbox, bc-radio: long labels wrap instead of making the page wider
* bc-segmented-control: fits narrow screens, and scrolls when its segments still don't
* bc-toolbar: bc-toolbar-actions takes items and moves those that don't fit into a menu, with optional arrow keys; new bc-toolbar-divider and bc-toolbar-spacer, a sub-title, sticky, and a selection mode (selected) with a count and a clear button. Long titles are cut (:truncate="false" wraps them), and it is no longer a table, which matters for CSS written for its cells
* bc-audio-player, bc-video-player: no more errors when they are removed while playing
* v-tooltip: a hidden tooltip on the right no longer makes the page wider; on phones left and right ones show on top
* Utility classes: the responsive ones also exist with xxl: (from 1400px)
* Composition API: useBcq() and useEmitter() return this.$bcq and this.$emitter in script setup
* create-becquerel 1.8.0: new projects can use the Composition API (an API style question, or --api composition); the Options API stays the default

## [3.40.0] - 2026-12-28

* Server-side rendering: the library can be imported and rendered in Node, with the same element ids on the server and in the browser; several Vue apps on one page each need their own app.config.idPrefix
* Links with tag="router-link" (bc-btn, bc-card, bc-heading, bc-list-item, bc-kpi, bc-lazy-image, bc-ambient-image, bc-flag) have their href again, so they work with the keyboard and open in a new tab; bc-breadcrumbs-item links respect the router's base
* bc-layout: floating-sidebars no longer blurs the page when only one sidebar is used, the sidebars' toggle icons line up with the header at any header-height, the keyboard focus follows the toggle when a sidebar opens, and it renders on a server
* bc-reactive-style: selectors with > or quotes work when rendered on a server
* CSS colors (#f00, rgb(), names) in bc-chart, bc-sparklines, bc-status-dot, bc-activity-heatmap, bc-svg-map and bc-stomp-box are the same when rendered on a server
* create-becquerel 1.7.0: new --nuxt option (off by default) for a server-rendered Nuxt project with the library set up, with the theme, layout, TypeScript, axios, Pinia and auto-import options

## [3.39.0] - 2026-12-27

* bc-swipeable-list: new component, a bc-list whose items are swiped left or right to show actions (color, icon, label, variant), with touch, mouse, trackpad or keyboard; an event per direction, full-swipe, disabled and inert items, and removed items collapse
* bc-carousel: content with swipes of its own (a bc-swipeable-list, another carousel, anything with data-no-swipe) no longer moves the slides too, also in swipeable bc-tabs

## [3.38.0] - 2026-12-27

* bc-transfer: new component, two lists to move items between (a dual listbox): checkboxes with select all, search, a maximum, a reorderable target list, an item slot, full keyboard control and form validation; the lists stack in narrow places
* bc-inline-edit: new component, a text that turns into a field when clicked: Enter or leaving saves, Escape cancels; with rules, a save function for servers, several lines and a slot for other fields
* bc-watermark: new component, a repeated text or logo (Confidential, Draft, a name) over its content, an existing element or the whole page, sharp at any zoom and also in print
* bc-audio-player: new appearance prop for skins: default, or winamp, the look of the classic desktop player (a beveled body, a green screen with the time and a moving spectrum, gray buttons, a black playlist)
* bc-video-player: the youtube prop became appearance="youtube" (default or youtube), so more skins can follow; replace youtube with appearance="youtube"
* bc-app: scrollbars follow the light and dark theme in browsers that support scrollbar-color; change them with the new --scrollbar-thumb-light, --scrollbar-thumb-dark, --scrollbar-track-light and --scrollbar-track-dark variables

## [3.37.0] - 2026-12-26

* bc-fieldset: new component, a native fieldset and legend with an icon, description, badge, header actions, a footer, an error state, collapsible sections (v-model:expanded) and three looks (outline, soft, ghost) that show which section has the focus
* bc-schema-form: new component, a form built from data: sections as fieldsets (collapsible), fields with their component, label, icon, width, default, validation rules and conditions (when), v-model:values, field slots and a components prop, so only the fields used are bundled

## [3.36.0] - 2026-12-25

* bc-audio-player: new component for self-hosted audio with a playlist (track art, artist, album), previous/next, skip, a seeker or waveform, chapters and a vertical volume slider; it shows tracks that can't be played and fills the lock screen's media controls
* bc-video-player: new component for self-hosted video with poster, aspect ratio, start-at, skip, chapters, WebVTT captions, a settings panel (speed, captions, quality), full screen, keyboard shortcuts, a badge or gate overlay, an error state and a youtube look; audio and video players pause each other
* bc-slider: aria-label names the input when there is no visible label, and value-template formats the tooltip and the value screen readers announce

## [3.35.2] - 2026-12-24

* bc-layout: the sidebars are as tall as the visible screen (100dvh) and their content takes the height left under the toggle row, so content at the bottom of a sidebar is no longer cut off on tablets

## [3.35.1] - 2026-12-24

* bc-chart: with more than 12 categories whose labels don't fit (e.g. a month of days), every n-th label is shown whole instead of all of them cut to an ellipsis

## [3.35.0] - 2026-12-24

* bc-timeline: bar-style (solid, dashed or dotted) and bar-color, also per segment (an item's barStyle and barColor), position (sections on both sides, left, right or alternating) and horizontal (a left-to-right timeline that scrolls sideways); markers are filled or hollow (marker-filled, an item's filled), round by default (marker-roundness 'full') and sized with marker-size (xs to xl or a CSS length, also per item), and their icons scale with them (an item's iconSize is gone); marker-elevation has no default shadow; label and event slots for richer sections, label-width for a narrow label side, and marker-y-align to line the markers up with the top of long ones
* bc-speed-dial: direction (up, down, left, right; a dial at the bottom now opens up), show-labels, radial (a quarter circle from a corner, a half circle elsewhere, always into the container, with radius and rotate-labels), backdrop, open-on-hover and v-model:expanded with show(), hide() and toggle(); an item's class goes to its button (e.g. brand colors); the actions overlay the page instead of pushing it, relative dials stay in the flow like static ones, and arrow keys, Home, End and Escape work

## [3.34.0] - 2026-12-24

* bc-svg-map: new component, interactive maps in the svg-maps format, loaded e.g. from a CDN only when shown (the library ships no map data), with selection, values on a color scale with a legend, tooltips, zoom and panning; the colors follow the light and dark theme, and keyboard and screen readers are supported
* bc-highlight: new component, marks the matches of a search in a text as native mark elements: one phrase, every word on its own or several terms in their own colors, optionally case-sensitive, ignoring accents or whole words only, with v-model:active-index (also set by clicking a mark) and scrollToMatch() for find next / previous
* bc-chip-group: new component, chips to pick from (filters, tags, a compact single choice), one or several at a time, with mandatory, max, max-visible (a "+n more" chip) and dismissible chips through v-model:items; a radiogroup with arrow keys for a single choice, toggle buttons for several
* bc-parallax: new component, a section whose background image (or slot) moves slower than the page, with bc-parallax-layer for layers at their own speeds, an overlay for readable text and the layers following the mouse (pointer); only transforms move, and nothing does with reduced motion
* bc-chip: selected (with selected-icon and selected-variant) draws a chip as selected, e.g. as a toggle

## [3.33.0] - 2026-12-23

* bc-pedalboard: modern, a sleek look like an audio plugin and now the default: dark enclosures tinted with each pedal's color, which lights the knobs' value arcs, the LED bar and the footswitch, with the names lined up above the footswitches; :modern="false" brings back the classic look
* bc-stomp-box: on a modern board, flat soft-touch footswitches, a large tuner screen, long names ending in an ellipsis and battle-worn ignored; the controls dialog keeps the logo plate beside the controls, which wrap only in their own column
* bc-pedalboard-split: the split and mix boxes follow the board's modern look
* bc-knob: cap-arc draws the value arc around a cap knob

## [3.32.0] - 2026-12-23

* bc-mention: new component, @mentions for a bc-text-field, single-line or multiline: typing a trigger opens a menu of names at the caret, filtered as you type, picked with the arrow keys and Enter or Tab; several triggers with their own lists (@ people, # topics), avatars, icons and sub-titles, load-items for names from a server, and the WAI-ARIA combobox pattern for screen readers

## [3.31.0] - 2026-12-23

* bc-chart: new component, bar (vertical or horizontal, grouped or stacked), line, area, pie, donut and gauge charts drawn as SVG without a charting library, bars and pies also in 3D; series read from item keys, axis titles and min/max, a legend that hides and shows items or series, tooltips, keyboard navigation and screen reader names, and PNG, JPEG and SVG downloads with the page's web fonts embedded
* bc-sparklines: interactive highlights the nearest point on hover, touch or the arrow keys with a tooltip (point-labels, format, a tooltip slot) and hover and select events; markers (last, minmax, all), fill, fixed scales through min and max; color takes theme colors (now primary by default), screen readers hear a summary of the values (labels), and download(), toBlob(), toDataURL() and toSVG() save it as PNG, JPEG or SVG
* Utility classes: justify-self-\*, order-first, order-last, place-items-\* and place-content-\*, and responsive variants (xs: to xl:) of hidden, block, flex, flex-row, flex-column, text-left/center/right and mt-\*/mb-\*

## [3.30.0] - 2026-12-23

* bc-slider: the value tooltip follows the thumb; persistent-tooltip shows it all the time; vertical renders the slider upright (length sets its height); show-thumb="false" hides the thumb
* bc-range-slider: each thumb gets its own tooltip that follows it; persistent-tooltip shows them all the time; vertical renders the slider upright (length sets its height); show-thumb="false" hides the thumbs
* bcq-ui-mcp 1.0.0: new MCP server for AI coding assistants (npx @martin.ivanov.brandcompete/bcq-ui-mcp): looks up components, props, events and guides in the installed version, and check_template reports invented components, props and events and the plain v-model in generated templates
* lib/ai: index.json, a machine-readable index of the reference with each page's purpose tags

## [3.29.0] - 2026-12-22

* bc-auto-grid: new component, a CSS grid for cards, tiles and galleries that fits as many equal columns as the width allows, without breakpoints (min-item-width, max-columns, gap, fit, align)

## [3.28.0] - 2026-12-22

* bc-text-field: mask-case="upper" or "lower" changes the case of the letters typed into a mask, e.g. an IBAN's country code
* bc-date-picker: month and year pickers (type="month" or "year"); presets for one-click values such as "Last 7 days"; formats with month names (MMM, MMMM) in the locale's language; mask makes typed dates follow an input mask built from the format; day-class, focusCalendar() and an invalid event for rejected typed text
* bc-calendar: type="month" or "year" shows only the months or years; multiple selects several dates, readonly shows them without changing them, day-class styles single days; goTo(), goToToday() and clear() for code
* bc-time-picker: range picks a from–to time in two panels (separator), disabled-times blocks times or intervals such as a lunch break; an invalid event for rejected typed text
* bc-date-time-picker: range picks a start and an end date and time (range-separator), disabled-times blocks times on every day, month names in the format; an invalid event for rejected typed text
* Date helpers: formatDate() and parseDate() take a locale and understand month names (MMM, MMMM)
* v-mask: new directive, the text field's input masks for plain inputs, with v-model, a letter case, a placeholder and a mask-complete event
* Validation: bc-rating, bc-slider, bc-range-slider, bc-knob and bc-color-picker take rules, validate-on, error and validate() like the other form fields; every field says "Checking…" while a slow async rule runs (the checking message, translatable), and validate-debounce waits for a pause in typing before checking
* bc-rating: name sends the value with a native form submit (a hidden input)
* bc-chip-input: validateField() checks its rules from code (its validate prop already has the name validate)
* bc-grid: gutter (0 to 3) spaces the columns evenly, align and justify place them in the row, fill makes them share the row equally; no-gutter="false" now pads the columns as well (it only shifted the grid before)
* bc-grid-col: a column sized with md:col no longer gets extra padding at that width
* Utility classes: align-self-auto, -start, -center, -end, -stretch and -baseline (the align self classes repeated the align-items ones)
* $bcq: isDarkTheme() tells whether bc-app shows the dark theme, reactive in templates ($bcq.isDarkTheme() ? 'a' : 'b')
* bc-async-form: the invalid event no longer gives the color picker's label as true
* create-becquerel 1.6.0: a new layout step (--layout) picks the header, left and right sidebars and footer of the app, or no bc-layout at all, so new projects no longer start with empty sidebars and footer, --git initializes a git repository, and importing only the used components is the default answer; the project configurator includes them

## [3.27.0] - 2026-12-21

* bc-pedalboard-split: new component, parallel paths inside bc-pedalboard: an A/B/Y box sends the signal through two rows of pedals (v-model:mode) and a merge box mixes them again (v-model:mix); splits nest, paths wrap, and pedals and splits can be moved, removed and dragged in anywhere
* bc-pedalboard: unpluggable cables (v-model:unplugged): a click on a cable or its plug pulls it out (with a tooltip saying so), disabling the units after it; the reorder, remove and insert events say which list (fromList, toList, list), and units the app renders through a component of its own are followed too; laid out again once a dialog it is in has scaled in
* bc-stomp-box: image paints a pedal's enclosure with artwork (a URL or CSS image, color as the fallback); the 4x12 cabinet stands straight, its upper speakers no longer slanted; public openDialog() and remove() methods, e.g. for a context menu; led-ticks turns the knobs' ticks into LED rings in the led-color; the controls dialog keeps the logo plate on the left, the controls centered beside it
* bc-qr-code: new component, a sharp SVG QR code of a text, URL, Wi-Fi login or phone number, encoded by the library itself (no dependency); four error correction levels, square, rounded or dotted modules in any color, a logo image or slot in the middle, and download(), toBlob(), toDataURL() and toSVG() for PNG and SVG files
* bc-knob: led-ticks (with appearance="cap") turns the ticks into a ring of LEDs, lit up to the value with a glow, in the led-color (else the color)

## [3.26.0] - 2026-12-18

* bc-pedalboard: new component, a board of guitar effect pedals, amps and cabinets (bc-stomp-box) joined by patch cables, with input and output buttons and the signal flowing; pedals have knobs, selectors, toggles or faders, footswitches, tap tempo, expression treadles or a tuner screen, and can be moved, dragged in from a palette of your own or off into a remove zone, with numbered empty slots, on one of nine board surfaces (slats, velcro, wood, perforated, rails, flight case, diamond plate, stage, the-shining), scaled down to fit narrow screens; one change event carries every pedal event
* bc-org-chart: new component, an organization chart drawn from a JSON feed of nested children, flat items with parent keys, or both; top down or left to right, with avatars or a custom node slot, several people in one node (members), collapsible nodes that can load their children, single or multiple selection, zoom, mouse panning, reveal() and keyboard navigation
* bc-particles: new component, a decorative canvas of soft dots drifting out of an element with now and then a burst and a ring, as on the home page, or paper confetti with mode="confetti"; CSS or theme colors (weighted), on all the time or only while active (e.g. hovered), burst() on demand; nothing moves under reduced motion
* bc-confetti: new app-wide component, confetti over the whole window from an element, a click or a point, through this.$bcq.confetti() or its burst()
* bc-marquee: new component, content moving sideways or up and down in an endless loop at a set speed, faded at the edges and paused on hover; links inside stay reachable with the keyboard, and under reduced motion it only scrolls
* bc-theme-toggle: new component, a light and dark theme button whose sun turns into a moon (v-model:dark); it can remember the choice (storage-key), follow the system setting, and spread the new theme from the button in a circle (view-transition)
* bc-relative-time: new component, "3 minutes ago", "yesterday", "in 2 weeks" in any language (Intl.RelativeTimeFormat), moving on by itself with one timer for the page, the exact date on hover, in a <time> element; min-unit, max-unit, absolute-after-days and a now prop; formatRelativeTime() gives the same text in code
* bc-scroll-progress: new component, a thin reading-progress bar for the window, a scroll container (scroll-target) or one element such as an article (content); fixed at the top or bottom of the window or in the flow, with a track, a progress event and a label that makes it a progressbar for screen readers
* bc-image-compare: new component, a before and after image comparison with a draggable divider (or press anywhere, or follow-pointer), horizontal or vertical, v-model:position, labels on the images, any content in the before and after slots; the handle is a slider for the keyboard and screen readers
* bc-activity-heatmap: new component, a contribution-graph grid of days colored by value (levels mixed from a theme or CSS color, or thresholds), any date range, month and weekday names from Intl, a legend, tooltips, a summary slot and selectable days; a keyboard-navigable grid whose days screen readers hear with their values
* bc-status-dot: new component, a presence or health dot (online, away, busy with a bar, offline hollow, or statuses of your own with any color and label), with pulse, ring, a visible label and a name for screen readers
* bc-avatar: status and status-props put a status dot in the corner, sized with the avatar; it stays visible in a bc-avatar-group
* bc-number-ticker: new component, a number counting up or down to its value, or rolling each digit like an odometer (mode="roll"), when it scrolls into view; Intl.NumberFormat formats and locales, easing, delay, a new value animates from the one shown; screen readers get the final value
* bc-shortcut-input: new form component recording a key combination for keyboard settings, in the command palette's notation (mod+shift+k); keys shown while held, Escape cancels, Backspace clears, require-modifier, use-mod, validation rules, the shortcut spoken in words to screen readers
* bc-signature-pad: new form component to sign with a mouse, finger or pen (smoothed ink that thins on fast strokes and follows pen pressure), undo and clear, a typed name in a handwriting font for keyboard users; the value is a PNG, SVG or JPEG data URL, toBlob() gives a file, validation rules work as in other fields
* Event bus: built in, `app.use(BcqUi)` creates `this.$emitter` unless the app has set one, so apps no longer set up a bus of their own; `createEmitter()` is a new named export; documented on the new API page, the first of a new API category, and in the events tables of the components that use it; the snackbar, notification and speed dial remove their listeners when unmounted (an existing mitt() bus keeps working)
* bc-confirm-dialog: new component, the dialog that answers this.$bcq.alert(), confirm() and prompt(), one at a time; appearance="macos" gives it the macOS alert look, with a big icon for each kind of call (icons)
* this.$bcq: new, one-line calls for the app-wide components: snackbar(), notify(), loading(), confetti() and the Promise-based alert(), confirm() and prompt(); createBcqApi() for apps without app.use(BcqUi); documented on the new Messages and Dialogs page
* bc-upload: rewritten: v-model:files, a drop-zone (folders, pasting), adding to the list with multiple and max-files, files that fail mime-types (now with wildcards and extensions), max-file-size or max-files listed with a message and a reject event instead of being passed on, icons by file type, a grid layout, max-image-dimension scaling photos down, an upload function with per-file progress, cancel and retry, validation rules, a file slot; it no longer renders a form of its own, so it works inside bc-async-form
* bc-dialog-box, bc-bottom-sheet, bc-command-palette, bc-popover: while closing, the fading overlay no longer blocks clicks and the page can scroll again at once (the dialog box blocked the page for a second)
* bc-loading-overlay: new event-bus prop, so $bcq.loading() can show and hide it
* bc-snackbar: a message with a color but no variant is shown in that color (solid) instead of without a background
* Date and time helpers: formatDate(), parseDate(), localeFormat(), formatTime(), parseTime(), formatRelativeTime(), toDate(), toIso(), addDays(), addMonths(), daysBetween() and isoWeek() are exported, the pickers' own parsing and formatting; documented on the new Date and Time Helpers page
* Global defaults: app.use(BcqUi, options) takes the app's locale, validation messages and prop defaults by component (or '*' for all), translated labels merged under a tag's own; BcqDefaults for apps without the plugin; documented on the new Global Defaults page
* Theming: createTheme() generates every variable of a color (solid, soft, outline, ghost, light and dark) from one base color with WCAG AA contrast, also for custom colors such as brand; applyTheme(), themeToCss() and the theme option of app.use(); documented on the new Theme Builder page
* variables.css: the theme colors regenerated with createTheme(), so every text reaches 4.5:1 in both themes: info, success and caution solids keep white text on slightly darker backgrounds, the dark theme gets lighter text and outlines, error messages a lighter red; the unused --tabs-bg-* variables are gone (update your copy)
* Types: every component's props as an exported interface (BcBtnProps, ...)
* create-becquerel 1.5.0: new projects render the app-wide snackbar, notification, loading overlay and confirm dialog, so this.$bcq works out of the box, with a snackbar and confirm example on the hello-world page; AGENTS.md describes the project as created (options, TypeScript, package manager)

## [3.25.1] - 2026-12-17

* bc-data-table: the row checkboxes have names (new select-row-label, "Select row {row}"), and the virtual scroller's resize detector no longer breaks the table structure for screen readers
* bc-dropdown: the options are announced as plain options (no table rows inside them), and the virtual scroller's resize detector is hidden from screen readers

## [3.25.0] - 2026-12-17

* bc-date-time-picker: new component, a date and a time in one field: a calendar and the time picker's clock (or columns) side by side, the value a local 'YYYY-MM-DDTHH:mm' string; min and max are full date-times, a picked day keeps its time or gets default-time, and dates and times can be typed
* bc-chat-message: new component, a chat or comment bubble for support widgets and AI assistants: sent and received messages, grouped by sender (first, last), avatar or initials, time, delivery status with Retry, sanitized HTML and an actions slot; bc-chat-typing shows the typing dots and announces them to screen readers
* bc-tour: new component, a guided product tour: step by step it dims the page around one element and explains it in a panel next to it with a callout arrow (placement, flipping, scrolling into view), with before-show for steps that need a section opened first, keyboard navigation and a focus-trapping dialog
* v-click-outside: new directive, calls a function on a press outside the element (pointerdown, so text selections starting inside don't count), with include for toggle buttons, disabled and an optional focus mode for keyboard users
* v-shortcut: new directive, a keyboard shortcut that clicks an element or focuses a field (mod is ⌘ on macOS, Ctrl elsewhere), or calls a handler; skips disabled, hidden and inert elements, single keys don't fire while typing, and the element gets aria-keyshortcuts
* bc-loading-overlay: can now cover a single card, table or form (contained, or target to place it in another element), with the content behind it inert while loading; new delay, blur, message and a slot for custom content
* bc-dropdown: new clearable prop, a clear button in the header while something is selected (also Delete or Backspace), plus icon-clear and a clear() method
* bc-data-table: the clear button of the select column filters works again and no longer opens the list

## [3.24.3] - 2026-12-16

* bc-bottom-navigation: with hide-on-scroll, a bar in the page flow no longer flickers in and out at the end of the scrolled content

## [3.24.2] - 2026-12-16

* bc-avatar-group: avatars past the limit stay hidden when they re-render (e.g. after a color change), and the "+" count follows avatars added or removed
* bc-sparklines: redraws when any prop changes (color, stroke-width), keeps decimal values, and draws an evenly thick line: stroke-width is now in pixels (default 2)

## [3.24.1] - 2026-12-16

* bc-tabs: tabs that don't fit now scroll sideways between arrow buttons instead of truncating their labels (new scrollable prop, on by default; also previous-icon, next-icon and labels), and the selected tab is scrolled into view; horizontal tabs can go below the panels (placement="bottom")
* bc-text-field: new strength-meter prop, a gradient bar that grows from red to green as a new password gets stronger, with its level as text (a built-in estimate without dependencies, or your own strength function; strength-colors, strength-change event), and caps-lock-warning, a hint while Caps Lock is on
* bc-color-picker: the format dropdown is disabled when there is only one format to choose from (formats)
* bc-dropdown: a disabled dropdown is now aria-disabled, so screen readers say so
* Validation: new minStrength rule, requiring a password strength level (the same estimate as the text field's strength meter)

## [3.24.0] - 2026-12-15

* bc-copy-btn: new component, a button that copies a text, a function's result or another element's value or text to the clipboard, then briefly shows a check mark and announces it to screen readers; icon-only or with a label, and it also works on plain http pages
* bc-terminal: new interactive mode: an input line running commands of your own (functions returning text or a Promise), with history, Tab completion, built-in help and clear, and a command event to handle input in the app; the copy button now also works on plain http pages
* bc-tabs: new swipeable prop: the panels slide when the tab changes, swiping a panel selects the next or previous tab, and the panels take the current one's height
* bc-carousel: new auto-height (the current slide's height, animated), keyboard, mouse-drag and carousel-role props
* bc-rating: new half-increments prop for ratings in half stars; values between the steps, such as an average of 3.7, are now drawn as partly filled stars

## [3.23.0] - 2026-12-15

* bc-editor: back, rewritten without Quill and dependencies: a configurable toolbar with shortcuts, own tools and a more button on narrow widths, sanitized HTML as its value, an optional HTML view, translatable through labels
* bc-dropdown: items take a style object for their label in the list
* bc-dialog-box: never larger than the screen: min-width is capped at its width, and taller content scrolls below the title bar
* AI coding assistants: the package ships a reference for them in lib/ai/ (setup, conventions, one file per component with its API and an example, the utility classes), generated from the docs for each version
* create-becquerel 1.4.0: new projects get an AGENTS.md pointing AI coding assistants at that reference, and a CLAUDE.md that loads it into every Claude Code session

## [3.22.0] - 2026-12-14

* bc-fab: new component, a floating action button for the page's main action, in a corner of the window or of its container; it can be extended with a label, slide away or fold to its icon while scrolling, be shown or hidden with visible, and work as a link or router link
* bc-list-item-content-title, bc-list-item-content-sub-title: truncated texts now get their ellipsis in narrow lists (they used to widen the list instead); set the text through the slot, as `v-text` replaces the element that carries the ellipsis

## [3.21.0] - 2026-12-14

* Smaller bundles: every component and directive can be imported by name (`import { BcBtn, vTooltip } from '@martin.ivanov.brandcompete/bcq-ui'`), and the new resolver (`@martin.ivanov.brandcompete/bcq-ui/resolver`) lets unplugin-vue-components import only what the templates use; `app.use(BcqUi)` works as before
* create-becquerel 1.3.0: new --auto-import option, for apps that bundle only the components they use

## [3.20.0] - 2026-12-14

* bc-ajax-bar: new component, a thin bar at the top or bottom of the page while requests run, driven by event-bus events (e.g. from axios interceptors) or its methods; it counts parallel requests and stays hidden for quick ones
* bc-circular-progress: new component, a ring version of bc-progressbar for buttons, cards and loading states, with the percentage or any content in the middle and an indeterminate spinner
* bc-knob: new appearance prop: cap draws a physical knob (a knurled cap with a pointer) turning with the value, its colors set by the new cap-color and cap-pointer-color props

## [3.19.0] - 2026-12-13

* bc-tree-select: new field for choosing from a hierarchy in a treeview panel: one item (leaves only, or folders-selectable; show-path) or several (multiple, with fully checked folders shown as one label), searchable, lazy folders (load-children), validation rules
* bc-segmented-control: new field for choosing one of a few options side by side (labels, icons or both), built on an exclusive bc-btn-group, with a label, a hint and validation rules
* bc-treeview: new activatable-folders prop (off: only leaves become active)
* bc-btn: a visible focus ring for keyboard focus
* bc-btn-group: new selected-variant prop; exclusive groups are radio groups (one Tab stop, arrow keys choose) and don't emit the same selection again; disabled disables every button for the keyboard too; unselecting no longer changes the bound selection array in place
* bc-data-table: the boolean column filter is named by its column for screen readers

## [3.18.1] - 2026-12-12

* bc-color-picker: channel sliders with striped (out-of-sRGB) ranges explain them in a tooltip (new outOfGamut text in labels)

## [3.18.0] - 2026-12-12

* Form validation: bc-text-field, bc-number-field, bc-autocomplete, bc-date-picker, bc-time-picker, bc-dropdown, bc-chip-input, bc-otp-input, bc-checkbox, bc-checkbox-group, bc-radio-group and bc-switcher take a rules prop (required, min/max, minLength/maxLength, minItems/maxItems, pattern, email, functions and async functions) and validate-on (blur, input or submit), show the failed rule's message in the hint area and have validate() and resetValidation()
* bc-number-field: new field for numbers, formatted for the locale with Intl.NumberFormat (format-options for currency, percent, decimals; prefix and suffix) and read back when typed, with up and down buttons (stacked, side by side, split or none, repeating while held), arrow and Page keys, min, max, step and large-step, announced as a spin button
* bc-async-form: checks its fields' rules before submitting, focuses the first invalid field and emits invalid instead of submit; novalidate, rule-messages (e.g. translations), validate() and resetValidation()
* bc-text-field: a field showing an error is no longer dimmed while unfocused

## [3.17.0] - 2026-12-11

* bc-autocomplete: new text field suggesting values while typing, from a list (filtered and highlighted) or loaded from a server (load-items or the search event, debounced, with a loading state), with free-text, min-chars, max-results and an item slot
* bc-pull-to-refresh: new component reloading its content when pulled down at the top, for lists in scroll containers and installed web apps, with a refresh event and done callback, v-model:refreshing, trigger(), a custom indicator slot and optional mouse pulling
* bc-system-bar: new component drawing a macOS or Windows window bar or an iOS or Android status bar (time, signal, Wi-Fi, battery) for mockups and prototypes, with a light/dark theme, UI colors, left/right/default slots, and window buttons that can emit close, minimize and maximize

## [3.16.1] - 2026-12-11

* bc-knob: dragging a knob on a touch screen no longer opens or closes the sidebars of a bc-layout with swipe-sidebars

## [3.16.0] - 2026-12-11

* bc-knob: new rotary control for values in a range (volume, gain, thermostats), turned by dragging around its center or up and down (drag-mode), the mouse wheel or the keyboard, with a v-model, steps, a formatted value in the middle (value-template or the default slot), tick marks, min/max labels and sizes

## [3.15.0] - 2026-12-11

* bc-carousel, bc-carousel-slide: new components showing slides one at a time or several side by side (slides-per-view, gap), sliding or fading, with arrows, dots, swiping, keyboard support, loop, autoplay with a play/pause button, and a v-model for the current slide

## [3.14.0] - 2026-12-11

* bc-splitter, bc-splitter-pane: new components for resizable panes side by side or stacked (horizontal), with min/max sizes, collapsible panes, a v-model for the sizes, lazy resizing, push-other-panes, nesting, and keyboard and screen reader support
* bc-pricing-table, bc-pricing-plan: new components comparing plans side by side, with a featured plan, a monthly/yearly period switch, prices formatted in a currency and locale, and included/excluded features
* bc-tabs: vertical tabs (vertical, placement, tabs-width) with Up/Down arrow keys, and wrap-below to show them horizontally on narrow screens

## [3.13.2] - 2026-12-11

* accessibility: keyboard support and screen reader semantics following the WAI-ARIA patterns across the library (focusable controls and named buttons, dialogs and focus handling, announcements, form labels and hints); components with built-in screen reader texts get a labels prop for translations; icons are hidden from screen readers unless they are links or have a name, so give icon-only buttons an aria-label or title
* bc-popover: new dialog-below prop, which shows the panel as a centered dialog (90% of the visible screen at most, over a backdrop) on narrow screens
* bc-dropdown: on touch screens the list opens on a tap, so scrolling the page from a dropdown no longer opens it; on phones the list opens as a centered dialog
* bc-color-picker: on phones the panel opens as a centered dialog
* bc-layout: sidebars slide at their full width instead of shrinking, with a softer easing (--sidebars-easing, now .4s; update your copy of variables.css) and no animation under prefers-reduced-motion
* v-scroll-lock: nested locks keep the page locked until the last one is removed
* utility classes: new sr-only class, which hides an element visually but keeps it for screen readers

## [3.13.1] - 2026-12-11

* bc-layout: swiped sidebars follow the finger and snap open or closed on release (a quick flick decides by its direction), with the floating sidebars' backdrop fading along; swipes work anywhere on the page (the browser keeps only vertical scrolling and pinch zoom), and sidebars clip their content while narrow, so it no longer spills over the header; on touch screens a closed sidebar can be pulled in from an invisible strip at the screen edge, and drags starting on the sidebar icons no longer freeze
* bc-collapsible-item: long labels and sub-labels are truncated with an ellipsis instead of widening the header

## [3.13.0] - 2026-12-10

* bc-layout: collapsed sidebars disappear by default (sidebars-collapsed-width is 0, was 42), and their expand icons move into the header, on the left or right; set sidebars-collapsed-width to 42 for the previous look. Touch swipes open and close the sidebars (swipe-sidebars)
* bc-terminal: a long title is truncated instead of widening the terminal and its container (it caused a horizontal scrollbar on narrow screens)

## [3.12.0] - 2026-12-10

* bc-color-picker: lch() and oklch() values and formats, with lightness, chroma and hue sliders; colors beyond sRGB keep their values, are shown clipped, and the out-of-sRGB parts of the lab, lch and oklch sliders are hatched; the channel sliders are labeled with full words (Red, Lightness, ...), translatable through labels and upper case unless labels-uppercase is off

## [3.11.1] - 2026-12-10

* bc-collapsible-item: emitting bc-collapsible-item:collapse without a payload closes every item again instead of throwing (broken since 3.9.1)

## [3.11.0] - 2026-12-10

* bc-range-slider: clicking the track moves the nearer thumb there, and dragging from the click moves it on (only the thumbs could be dragged before)
* bc-data-table: sticky-columns keeps the first columns (and the selection column) in view while scrolling sideways; expandable-rows opens a detail panel under a row (expanded slot, v-model:expanded, single-expand, expand-on-click, setRowExpanded()/collapseRows()), with pagination and virtual scrolling
* bc-treeview: finished: items as an array of { value, label, icon, children } nodes, v-model:opened, v-model:selected (checking a folder checks its contents, or selection-mode "independent") and v-model:active, keyboard navigation, search, lazy loading (load-children), prepend/label/append slots and expandAll()/collapseAll(); it no longer writes into the items, and the old format still works
* New bc-checkbox-group form component: checkboxes from items with an array v-model:value, vertical or in a row, an optional select all checkbox with a partly checked state, disabled items and a max
* New bc-bottom-navigation component: a bar of main destinations with icons, labels (always, selected or never), active icons and badges; items switch a v-model:value or are vue-router or plain links, and the bar can be fixed and hide on scroll
* New bc-bottom-sheet component: a panel sliding up from the bottom, closed by dragging or flinging it down, with optional snap points (v-model:snap), modal or non-modal, persistent, and header/footer slots
* bc-color-picker: a custom panel instead of the browser's color input: saturation/brightness area, hue and alpha sliders, per-format sliders for fine tuning, a text field, named colors, swatches and an eye dropper. The v-model accepts hex, rgb(a), hsl(a), lab and named colors, its format is detected and kept, and a dropdown converts it (allow-format-change); new change event and open()/close()/toggle() methods

## [3.10.0] - 2026-12-09

* New bc-terminal component: shell commands and their output in a terminal window, with a prompt that can't be selected, colored output, comment, success, warning and error lines, a title bar, a copy button for the commands only and an optional typing animation (typing, restart())

## [3.9.1] - 2026-12-09

* bc-tabs: panels written out one by one work (they crashed unless they came from a v-for), and a valueless disabled attribute disables a tab
* bc-avatar-group: the default limit 0 shows every avatar without the "+" avatar, and limit 1 shows one avatar plus "+N" (it hid them all)
* bc-breadcrumbs: without vue-router the items are plain links, even with use-router left at its default
* bc-collapsible: in single mode, opening an item only closes the items of the same collapsible; the items remove their event listeners when they unmount
* bc-navigator-online: removes its online/offline listeners when it unmounts
* bc-meter-group: items written out one by one (not from a v-for) no longer crash it
* bc-loading-overlay, bc-meter-group-item: visible and value are plain props; their never-emitted update:visible and update:value events are gone (an existing v-model still works)
* bc-heading: divider-margin is typed as an Array
* v-intersect: the root, rootMargin, scrollMargin and threshold options are read from the directive value (they were ignored), and the observer disconnects when the element unmounts
* v-resize: the window listener is removed when the element unmounts (it used a Vue 2 hook), and a new callback replaces the old one
* v-aspect-ratio, v-gradient-text: they update when their value changes

## [3.9.0] - 2026-12-08

* bc-text-field: input masks (new mask prop, plus mask-placeholder, unmasked-value, mask-complete and isMaskComplete()); the clear icon is hidden while the field is empty and not focused
* bc-data-table: resizable columns (resizable-columns, v-model:column-widths) and drag-and-drop column reordering (reorderable-columns, v-model:column-order); sortable columns always show both sort arrows, the inactive one dimmed; zebra, hovered and selected rows are visible in the dark theme (new -dark variables)

## [3.8.0] - 2026-12-08

* bc-dropdown: the items list is now a bc-popover under the header, as wide as it: containers with overflow: hidden no longer clip it, it flips above the header when there is no room below, and Escape closes it; the items-z-index default is now 1100 (the list is teleported, so it must be above a dialog box); expanded dropdowns still show the list inline; keyboard support: the header is a Tab stop (a combobox), Enter/Space/arrow keys open the list, arrow keys, Home/End and PageUp/PageDown move through the items (skipping disabled ones), Enter/Space select (a single-select dropdown closes, a multiple one stays open), Escape/Tab close, typing jumps to the matching item (type-ahead), searchable dropdowns move the focus to the search field, expanded dropdowns get the same keys on their list; picking a multiple dropdown's item no longer mutates the value prop
* bc-split-btn: the items list is now a bc-popover, as wide as the buttons by default: containers with overflow: hidden no longer clip it, it flips above the buttons when there is no room below, and Escape closes it; the items-z-index default is now 1100 (the list is teleported, so it must be above a dialog box). The elevation shadow follows the buttons' roundness (it was drawn around a square box), clicking the arrow of an open split button closes it again, and removing a split button no longer stops the others from closing each other; keyboard support: the arrow button is a menu button (new toggle-label prop for its accessible name), Enter/Space/ArrowDown open the items with the first one focused (ArrowUp: the last one), arrow keys, Home/End and type-ahead move through them (skipping disabled ones), Enter/Space pick, Escape and Tab close and return the focus to the arrow button
* bc-context-menu: the menu is now a bc-popover at the pointer: it flips and stays in the viewport, Escape closes it, scrolling the page closes it instead of locking the page scroll (the scrollbar no longer disappears while it is open), a second right click moves it, icons-provider now applies to the item icons, and its event listener is removed when it unmounts
* bc-tooltip: now a bc-popover anchored to the target: it flips to the opposite side when there is no room, stays in the viewport (its callout still points at the target's center), and Escape closes it; the z-index default is now 1300 (above dialog boxes, popovers and the command palette), and its event listeners are removed when it unmounts
* bc-popover: new border-width prop; the panel gets --bc-popover-anchor-x/-y, the anchor's center relative to the panel, e.g. for arrows
* bc-btn: every size now has its own paddings, growing with the font size (base had none, xs to md shared one); icons keep a distance from the button's edge, and icon-only and loading buttons are square
* bc-data-table: column filters (new filterable prop), shown under each header's label and sort icon: text (contains), number (min/max), select (checkboxes of the column's values), date (a date range) or boolean (any/yes/no) per header, custom filter functions, v-model:filters and a public clearFilters() method; they combine with the search, apply before sorting and paging, and select-all covers the filtered rows. The visible columns menu (toggle-columns) is now a bc-popover: it stays in the viewport, isn't clipped, closes on Escape or an outside click, opens with the context menu key and can be used with the keyboard; new visible-columns-label prop (its aria-label); the visible-columns-context-menu-z-index default is now 1100 (the menu is teleported, so it must be above a dialog box)

## [3.7.1] - 2026-12-07

* bc-layout: on small screens (floating sidebars), a collapsed sidebar no longer leaves an empty gap when the layout has no such sidebar (e.g. no sidebar-right slot)

## [3.7.0] - 2026-12-07

* New bc-calendar component, an inline month view for picking a date or a date range (v-model:value as ISO strings): min, max and disabled dates, min-range and max-range, several months side by side, a month/year picker for distant dates, localized names, week numbers, a day slot and keyboard navigation
* New bc-date-picker component, a text field that opens a bc-calendar in a bc-popover, for a single date or a range: dates can be typed (in the locale's format or a custom one) or picked, every calendar option, clearable, a footer slot for presets and a change event for final values
* New bc-time-picker component, a text field that opens a clock face or scrollable hour, minute and optional second columns in a bc-popover (v-model:value as 'HH:mm'): typed or picked times, the locale's 12- or 24-hour clock and AM/PM words, min, max, minute and second steps, a footer slot and a change event
* New bc-command-palette component, a ⌘K / Ctrl+K search dialog for pages and actions: grouped items with icons, descriptions and shortcut keys, accent-insensitive and optional fuzzy search with highlighted matches, full keyboard support, and item, empty and footer slots
* Fixed the mx-auto utility class, which set only the right margin
* bc-popover: new match-anchor-width prop (the panel at least as wide as its anchor); Escape no longer closes the popover when its content already handled the key (e.g. a calendar cancelling a range)
* TypeScript types: props accepting both a function and another type (e.g. disabled-dates) produced invalid TypeScript

## [3.6.0] - 2026-12-04

* New bc-popover component, a floating panel anchored to another element, for rich content such as forms and lists: 12 placements with flipping and viewport clamping, click, hover, focus or manual triggers, teleported so overflow doesn't clip it, nested popovers and keyboard focus handling

## [3.5.0] - 2026-12-03

* New bc-otp-input component, for one-time passwords and verification codes: one field per character, auto-advance while typing, pasting or SMS autofill fills every field, numeric/alphabetic/custom characters, separators between groups and a complete event once the code is filled
* bc-text-field: max-length and min-length now set the HTML maxlength and minlength attributes (they set max and min, so the length wasn't limited)

## [3.4.0] - 2026-12-03

* New bc-chip-input component, for entering a list of values (tags, keywords, emails) as chips: separator keys and pasting add chips, Backspace or the dismiss icon removes them, duplicate check, max, validation and editable chips
* bc-text-field: the keydown and keyup events were swapped (keydown was emitted on key-up and the other way round)

## [3.3.2] - 2026-12-02

* JetBrains IDEs: lib/web-types.json now links every component to its export in the package (source), which JetBrains IDEs need to offer completion for library components

## [3.3.1] - 2026-12-02

* JetBrains IDEs (WebStorm, PhpStorm, IntelliJ): autocomplete and documentation on hover for all components (props, events, slots) and directives, from the new lib/web-types.json; bc-* tags are no longer reported as unknown HTML tags

## [3.3.0] - 2026-12-02

* New bc-stepper and bc-stepper-step components, for multi-step flows and wizards (v-model:step): built-in previous/next buttons, step validation (valid or an async before-leave), completed and error states, editable and non-linear navigation, a vertical layout and keep-alive steps

## [3.2.1] - 2026-12-02

* bc-async-form: the form-data default is an empty object (it returned undefined)
* TypeScript declarations: props defined in mixins are now included, for bc-card, bc-card-actions, bc-card-text, bc-card-title, bc-kpi, bc-slider and bc-range-slider
* bc-snackbar: removed an unused mitt import
* Updated the documentation URL in the bundle file headers

## [3.2.0] - 2026-12-01

* bc-data-table: virtual scrolling of the rows (vue-virtual-scroller), for large data sets; new row-height prop
* bc-data-table: pagination (paginated-rows, v-model:page, v-model:items-per-page, items-per-page-options, items-per-page-label, page-info-label, pager-props)
* bc-data-table: selectable rows with a select-all header checkbox (selectable-rows, v-model:selected, item-key, select-all-label) and the getSelectedRows() method
* bc-data-table: color and variant props
* bc-data-table: per-column sorting options in headers (sortType: 'auto', 'number', 'date' or 'string', or a custom sort function); empty values sort last
* bc-data-table: the search only matches visible columns (headers can opt out with searchable: false)
* bc-data-table: the scrollbars stay visible on tables with many columns
* bc-data-table: toggling columns no longer modifies the visible-columns array passed in
* bc-pager: visible-pages and ellipsis props, for showing many pages as 1 … 4 5 6 … 100
* bc-data-table now requires RecycleScroller (vue-virtual-scroller) to be registered globally, like bc-dropdown

## [3.1.2] - 2026-11-26

* Variables editor and variables.css fix

## [3.1.1] - 2026-11-23

* Fixed the "Plugin has already been applied to target app" warning on app.use(BcqUi)

## [3.1.0] - 2026-11-18

* Bundled distribution
* TypeScript Declaration File

## [3.0.1] - 2026-11-17

* Removed Quill and bc-editor
* Toolchain updates

## [3.0.0] - 2026-03-13

Version 3.0.0 is a major update of Becquerel UI introducing support for Vue 3 

[//]: # (### Added)

[//]: # (- **What's New 1:** Add content...)

[//]: # (- **What's New 1:** Add content...)

[//]: # (### Fixed)

[//]: # (- **Bugfix 1:** Add content...)

[//]: # (- **Bugfix 2:** Add content)

[//]: # (### Removed)

[//]: # (- **Removed 1:** Add content...)

[//]: # (- **Removed 2:** Add content...)
