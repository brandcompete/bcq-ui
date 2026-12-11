# Changelog

## [3.13.2] - 2026-12-11

* bc-popover: new dialog-below prop, which shows the panel as a centered dialog (90% wide, at most 90% high, over a backdrop) on screens narrower than the given width; the dialog stays inside the visible part of the screen, also with the on-screen keyboard or address bar shown
* bc-dropdown: on touch screens the list opens on a tap, so scrolling the page from a dropdown no longer opens it; on screens narrower than 576px the list opens as a centered dialog showing more items
* bc-color-picker: on screens narrower than 576px the panel opens as a centered dialog (popover-props can change or turn this off with dialog-below)
* v-scroll-lock: nested locks keep the page locked until the last one is removed
* bc-tabs: keyboard support (arrow keys, Home, End) and tab/tabpanel semantics for screen readers
* bc-collapsible-item: the header is a keyboard-focusable button announcing its expanded state; collapsed content is skipped by Tab and screen readers
* bc-dialog-box: announced as a (modal) dialog named by its title; a modal one takes and returns the focus and keeps Tab inside; Escape closes it unless persistent without a dismiss button; new labels prop
* bc-checkbox, bc-radio, bc-switcher: reachable with the keyboard (their native inputs are focusable, with a focus ring), bc-switcher announced as a switch
* bc-rating: a radio group for screen readers and the keyboard (arrow keys, Home, End); new labels prop
* bc-icon, bc-svg-icon: hidden from screen readers unless given a role or a name, or used as a link or a focusable element
* bc-alert: announced to screen readers, at once for danger/caution colors, politely for the others; the dismiss icon is a keyboard-focusable button named by the new labels prop
* bc-snackbar: messages are announced to screen readers (danger ones at once); the dismiss icon is a keyboard-focusable button named by the new labels prop, out of the Tab order while hidden
* bc-progressbar: a progressbar for screen readers, named by its label, with its value; new labels prop
* bc-meter-group: the items are meters named by their labels, in a group named by the label
* bc-pager: a navigation landmark with named buttons and the current page marked; new labels prop
* bc-breadcrumbs: a navigation landmark, dividers hidden from screen readers; new labels prop
* bc-stepper: completed steps and steps with an error say so to screen readers; new labels prop
* bc-loading-overlay: announces "Loading" while visible; new labels prop
* bc-slider, bc-range-slider: the inputs are named by the label and described by the hint, the range slider's thumbs as minimum and maximum; new labels prop on bc-range-slider
* bc-text-field: the input is named by its label alone, described by the hint and marked invalid on error; the clear icon is a keyboard-focusable button; new labels prop
* bc-btn-group: a group for screen readers, the buttons announcing whether they are pressed, icon-only ones named by their hint
* bc-btn: busy for screen readers while loading, keeping its label as its name
* bc-speed-dial: the trigger is named and announces whether it is expanded, closed items are out of the Tab order; new labels prop
* bc-chip: the dismiss icon is a keyboard-focusable "Remove" button (also in bc-chip-input); new labels prop
* bc-upload: the clear and remove-file icons are named buttons; new labels prop
* bc-list, bc-list-item: a list of links reads as links, no longer as a table
* bc-layout: sidebars slide in and out at their full width instead of shrinking, so their content no longer reflows while they move, with a softer, decelerating easing (--sidebars-easing, now .4s; update your copy of variables.css to get it) and no animation under prefers-reduced-motion; the sidebar toggles are keyboard-focusable buttons announcing whether their sidebar is expanded, the focus following them between the sidebar and the header; the sidebars are named; new labels prop
* bc-date-picker, bc-time-picker: the field is a combobox for screen readers
* bc-treeview, bc-data-table: valid tree and table semantics (the expand column's header is named)
* bc-dropdown: named even without a label or title; new labels prop
* bc-vid: new title prop naming the video frame for screen readers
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
* bc-treeview: finished and on the docs site: items as an array of { value, label, icon, children } nodes, v-model:opened, v-model:selected (checking a folder checks its contents, or selection-mode "independent") and v-model:active, keyboard navigation, search, lazy loading (load-children), prepend/label/append slots and expandAll()/collapseAll(); it no longer writes into the items, and the old format still works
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
* docs: every component and directive page has a runnable example, which opens in StackBlitz from the sidebar; corrected code samples and docs tables (multiline-ellipsis, split-btn, context-menu, meter-group, progressbar, rating, heading, brand-color, layout, pager)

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
* docs: the bc-rating page moved from the UI components to the form components (/forms/rating; /ui/rating redirects there)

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

Version 3.0.0 is a major update of Becquerel UI introducing support for Vue3 

[//]: # (### Added)

[//]: # (- **What's New 1:** Add content...)

[//]: # (- **What's New 1:** Add content...)

[//]: # (### Fixed)

[//]: # (- **Bugfix 1:** Add content...)

[//]: # (- **Bugfix 2:** Add content)

[//]: # (### Removed)

[//]: # (- **Removed 1:** Add content...)

[//]: # (- **Removed 2:** Add content...)
