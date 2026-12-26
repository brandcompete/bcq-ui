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
