# Changelog

## [3.6.0] - 2026-12-04

* New bc-popover component, a floating panel anchored to another element for real content (text, forms, lists): activator and default slots, v-model:visible
* bc-popover: placement (top, right, bottom, left, each centered or with -start/-end), offset, flip to the opposite side when there's no room; always kept inside the viewport and following its anchor on scroll and resize
* bc-popover: trigger prop ('click', 'hover' with open-delay and close-delay, 'focus' or 'manual'), close-on-click-outside and close-on-escape, disabled; open(), close(), toggle() and updatePosition() methods
* bc-popover: anchor prop (an element, template ref or CSS selector) to position it next to another element than the activator
* bc-popover: teleported into bc-app (teleport-to prop), so parents with overflow: hidden don't clip it; width, max-width, max-height, elevation, roundness and z-index props
* bc-popover: nested popovers (clicks inside an inner one don't close the outer one, Escape closes the innermost first); aria attributes for the activator, the focus moves into the panel and back to the activator

## [3.5.0] - 2026-12-03

* New bc-otp-input component, for one-time passwords and verification codes: one field per character, v-model:value (an array, one character per field), length, mask
* bc-otp-input: typing moves to the next field, Backspace in an empty field clears the previous one, pasting (or an SMS autofill) fills the fields
* bc-otp-input: characters prop ('numeric', 'alpha', 'alphanumeric', 'any' or a RegExp); refused characters show the field in the error state; numeric codes bring up the number keyboard on phones
* bc-otp-input: label, hint and labels-uppercase props; visual separators between groups of fields (separators, separator, separator slot)
* bc-otp-input: complete event (the code as a string, once every field is filled), error and autofocus props, clear() and focus() methods
* bc-otp-input: arrow keys, Home and End move between the fields, Delete clears the current one; every field has an aria-label (field-label prop), described by the label and hint
* bc-otp-input: uppercase and readonly props; roundness and border-width for the fields
* bc-text-field: max-length and min-length now set the HTML maxlength and minlength attributes (they set max and min, so the length wasn't limited)

## [3.4.0] - 2026-12-03

* New bc-chip-input component, for entering a list of values (tags, keywords, emails) as chips: v-model:chips, the chips wrap onto new lines and the text field takes the remaining space
* bc-chip-input: separators prop (keys that add a chip, default Enter and comma), pasted text is split into several chips, values are trimmed, allow-duplicates and max props
* bc-chip-input: chips are removed with their dismiss icon or Backspace in the empty field; add and remove events for every chip
* bc-chip-input: label, hint, labels-uppercase and error props, a validate function whose error message is shown in place of the hint, case-sensitive duplicate check (can be turned off), icon and icon-provider
* bc-chip-input: editable (double-click a chip to edit it in the field, the edit event) and readonly props
* bc-text-field: the keydown and keyup events were swapped (keydown was emitted on key-up and the other way round)

## [3.3.2] - 2026-12-02

* JetBrains IDEs: lib/web-types.json now links every component to its export in the package (source), which JetBrains IDEs need to offer completion for library components

## [3.3.1] - 2026-12-02

* JetBrains IDEs (WebStorm, PhpStorm, IntelliJ): autocomplete and documentation on hover for all components (props, events, slots) and directives, from the new lib/web-types.json; bc-* tags are no longer reported as unknown HTML tags

## [3.3.0] - 2026-12-02

* New bc-stepper and bc-stepper-step components, for multi-step flows and wizards: v-model:step, a header with step numbers or icons, labels and hints, and completed, current and error states
* bc-stepper: built-in previous and next buttons (actions prop; previous-label, next-label, finish-label, previous-icon, next-icon, finish-icon, variant), the complete event on the last step, and the next(), previous(), goTo() and getSteps() methods
* bc-stepper: conditions for moving on, with the valid prop or a before-leave function (which may return a Promise) on bc-stepper-step; a step that isn't fulfilled stays current and shows the error state
* bc-stepper: editable (clickable header steps, linear unless non-linear), vertical, keep-alive (visited steps keep their state), labels-uppercase, complete-color, complete-icon, error-icon
* bc-stepper-step: label, hint, icon, complete, error, disabled, valid and before-leave props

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
