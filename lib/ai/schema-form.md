# Schema Form (`bc-schema-form`)

Docs: https://bcq-ui.brandcompete.com/forms/schema-form/

The `schema-form` component builds a whole form from data: an object of sections, each a [fieldset](https://bcq-ui.brandcompete.com/forms/fieldset/), with fields keyed by name, their component, label, icon, width, default and validation `rules`, all of which can come from JSON. Fields can depend on others (`when`), sections can collapse, and the values are one `v-model:values` object. It validates and submits through [async-form](https://bcq-ui.brandcompete.com/forms/async-form/), takes any field component (also your own) and only bundles the fields you pass or register.

## `<bc-schema-form>`

### Props

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `v-model:values` | Object |  | {} | The values by field name; fields without a value start with their `default`, else with their component's own default |
| `collapsible` | Boolean |  | false | Makes every section with a legend collapsible (a section's own `collapsible` wins); closed sections with invalid fields open on submitting |
| `color` | String |  | primary | The submit button's color and the sections' accent: one of the [UI colors](https://bcq-ui.brandcompete.com/content/ui-colors/) |
| `components` | Object |  | {} | The field components by name (`{ BcTextField, BcDropdown }`, or keyed by type), for apps that import components one by one; with `app.use(BcqUi)` the globally registered ones are used. A field type without a component is left out with a console warning |
| `disabled` | Boolean |  | false | Disables every field and the buttons |
| `gutter` | Number\|String |  | 2 | The space between the fields, as in [bc-grid](https://bcq-ui.brandcompete.com/content/grid/) |
| `inert` | Boolean |  | false | Makes the form `inert` |
| `labels` | Object |  | {} | The buttons' texts, merged over the defaults (so a partial object works, e.g. for translations): `{ submit: 'Submit', reset: 'Reset' }` |
| `reset-button` | Boolean |  | false | Shows a reset button, which restores the values the form started with |
| `schema` | Object | yes | undefined | The form: an object of sections (`{ key: { legend, icon, description, badge, collapsible, expanded, variant, color, fields } }`), each shown as a [fieldset](https://bcq-ui.brandcompete.com/forms/fieldset/) when it has a legend, or `{ fields }` for one section. Fields are keyed by name: `{ type, label, icon, rules, span, default, when, inputType, ... }`; see the schema in the code tab |
| `submit-button` | Boolean |  | true | Shows the submit button |
| `variant` | String |  | outline | The sections' look: `outline`, `soft` or `ghost` (a section's own `variant` wins) |

### Events

| Event | Payload | Description |
| --- | --- | --- |
| `update:values` | Object | Emitted on updating the `v-model:values` |
| `submit` | Object | Emitted when the form is submitted and every shown field is valid, with the values of the shown fields (fields hidden by `when` are left out) |
| `invalid` | Array | Emitted instead of `submit` when fields are invalid: `[{ name, label, message }]`; closed sections with invalid fields open |
| `reset` | undefined | Emitted after the reset button restored the values |

### Slots

| Slot | Description |
| --- | --- |
| `field:` | A field of your own instead of the generated one, with `{ fieldName, field, value, update }`: call `update(value)` to set its value |
| `actions` | Buttons of your own instead of submit and reset, with `{ values, disabled }`; use `type="submit"` to submit |

### Methods (through a template ref)

| Method | Returns | Description |
| --- | --- | --- |
| `validate()` | Promise | Checks every shown field's `rules` (showing all messages, opening closed sections with invalid fields); resolves to whether all passed |
| `resetValidation()` | undefined | Hides every field's message |
| `reset()` | undefined | Restores the values the form started with |

## Example

A complete single-file component (`app.use(BcqUi)` registered globally):

```vue
<template>
  <bc-container :class="['p-4']">
    <bc-schema-form
      v-model:values="values"
      :schema="schema"
      reset-button
      @submit="result = `Submitted: ${JSON.stringify($event)}`"
      @invalid="result = `Check: ${$event.map(item => item.label || item.name).join(', ')}`" />
    <p :class="['opacity-70', 'mt-3']">{{ result }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      values: {},
      result: '',
      // the form as data: it could just as well come from a server
      schema: {
        contact: {
          legend: 'Contact',
          icon: 'account-outline',
          description: 'How we can reach you',
          fields: {
            name: { type: 'text-field', label: 'Name', icon: 'account', rules: ['required'], span: 6 },
            email: { type: 'text-field', inputType: 'email', label: 'E-mail', icon: 'email-outline', rules: ['required', 'email'], span: 6 },
            contactBy: { type: 'radio-group', label: 'Contact me by', default: 'email', items: [{ value: 'email', label: 'E-mail' }, { value: 'phone', label: 'Phone' }] },
            phone: { type: 'text-field', inputType: 'tel', label: 'Phone', icon: 'phone', rules: ['required'], when: { field: 'contactBy', equals: 'phone' } }
          }
        },
        more: {
          legend: 'More',
          icon: 'tune',
          collapsible: true,
          expanded: false,
          fields: {
            newsletter: { type: 'switcher', label: 'Send me the newsletter' }
          }
        }
      }
    }
  }
}
</script>
```
