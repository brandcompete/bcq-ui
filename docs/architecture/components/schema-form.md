# `<bc-schema-form>`

A form built from data (`schema`): an object of sections, each a `<bc-fieldset>` when it has a `legend` (a plain `div` otherwise), with fields keyed by name in a `<bc-grid>`, all inside a `<bc-async-form>`, which does the validation, the focus on the first invalid field and the `invalid`/`submit` events. `{ fields }` alone is one section.

## Field components: a registry, no imports

The schema form imports no form field. A field's `type` (`text-field`) becomes a component name (`BcTextField`), looked up in the `components` prop (by that name or by the type), then in the app's global registrations (`this.$.appContext.components`, filled by `app.use(BcqUi)`); a component object as `type` is used as it is. So apps importing components one by one bundle only the fields they pass, and the schema form itself is only bundled when used. A type without a component is left out with one console warning.

## Reading a component instead of a table of types

There is no list of field types. `declarationsOf()` collects a component's `props` and `emits`, its mixins and `extends` included (cached in a `WeakMap`), and from them:

- the v-model: the first of `MODEL_PROPS` (`value`, `checked`, `chips`, `files`, `selection`) with an `update:<prop>` event;
- `label`: passed as a prop when declared, else rendered above the field as a `<bc-text-field-label>` with `aria-labelledby` (plus `aria-label`, which `<bc-async-form>`'s error list reads), e.g. the groups and the calendar;
- `icon`: passed as `iconLeft` or `icon`, whichever exists;
- `name`: set to the field's key when declared and not given.

Every other key of a field (minus `SCHEMA_KEYS`) goes to the component as a prop or attribute, so new fields and an app's own `v-model:<prop>` components work without changes. `type` names the component, so a text field's own `type` is `inputType`. A `radio-group`'s `items` become `<bc-radio>` children (the radio group has no items prop).

## Values, when, sections

- `currentValues` is the form's own copy; `update:values` emits it, and the `values` watcher ignores its own object coming back. Fields' `default`s fill missing values at creation and when the schema changes; `initialValues` is the reset copy (`copyValue()` copies lists and plain objects, keeps files and dates), which gets the defaults of a new schema too.
- `when`: a function of the values, or `{ field, equals | in | not }`, or `{ field }` (filled; an object, e.g. weekly hours, when one of its values is). Hidden fields aren't rendered (so `<bc-async-form>` doesn't check them) and their values are left out of `submit`.
- `collapsible` (the form's prop, for sections with a legend; a section's own wins) and `expanded`: the open state lives in `expandedSections`. A closed section is `inert`, so `<bc-async-form>` can't focus a field inside: `onInvalid()` (and `validate()`, through `<bc-async-form>`'s `checkFields()`) opens every closed section with an invalid field and focuses the first invalid field (the first focusable element in its `data-field` column) after the next tick when it was in one.
- `span`: a number counts from `md` up (one column on `sm`/`xs`), or `{ xl, lg, md, sm, xs }`.

## Slots

`field:<name>` replaces a field (`{ fieldName, field, value, update }`); `actions` replaces the buttons.
