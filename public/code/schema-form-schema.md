// schema prop: an object of sections, each a bc-fieldset when it has a legend
{
  contact: {
    legend: 'Contact', // the section's title (without it, the fields show without a fieldset)
    icon: 'account-outline',
    description: 'How we can reach you',
    badge: 'Required',
    collapsible: false, // a section's own; the form's collapsible prop sets it for every section
    expanded: true, // a collapsible section starts open
    variant: 'outline', // instead of the form's variant
    color: 'primary', // instead of the form's color
    fields: {
      // the key is the field's name (in the values, the submitted data and the field's name attribute)
      email: {
        type: 'text-field', // the component: text-field, dropdown, date-picker, ... (BcTextField), or a component object
        label: 'E-mail', // the field's label (fields without a label prop, like the groups, get one above them)
        icon: 'email-outline', // the field's icon or icon-left, whichever it has
        inputType: 'email', // a text field's own type (type names the component here)
        rules: ['required', 'email', { minLength: 5 }], // bc-async-form's validation rules (strings and objects are JSON)
        span: 6, // grid columns from md up (one column below), or { xl, lg, md, sm, xs }
        default: '', // the value it starts with when v-model:values has none
        when: { field: 'contactBy', equals: 'email' }, // shown only then: { field, equals | in: [...] | not }, { field } (filled), or (values) => Boolean
        hint: 'We never share it' // every other key goes to the component as a prop or attribute
      },
      contactBy: { type: 'radio-group', label: 'Contact me by', items: ['email', 'phone'] } // radio items: values or { value, label }
    }
  }
}

// or one section without a legend
{ fields: { name: { type: 'text-field', label: 'Name' } } }

// components prop, for apps that import components one by one (with app.use(BcqUi) every field is there already)
import { BcSchemaForm, BcTextField, BcRadioGroup, BcRadio } from '@martin.ivanov.brandcompete/bcq-ui'
// <bc-schema-form :components="{ BcTextField, BcRadioGroup, BcRadio }" ... />
