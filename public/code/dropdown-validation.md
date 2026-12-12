<bc-async-form :form-data="validation">
  <bc-dropdown
    v-model:value="validation.size"
    name="size"
    label="Size"
    :items="sizes"
    :rules="[{ required: true, message: 'Choose a size' }]" />
  <bc-dropdown
    v-model:value="validation.toppings"
    name="toppings"
    label="Toppings"
    multiple
    :items="toppings"
    :rules="toppingsRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { size: [], toppings: [] },
      sizes: [
        { label: 'Small', value: 'small' },
        { label: 'Medium', value: 'medium' },
        { label: 'Large', value: 'large' }
      ],
      toppings: [
        { label: 'Basil', value: 'basil' },
        { label: 'Mushrooms', value: 'mushrooms' },
        { label: 'Olives', value: 'olives' },
        { label: 'Peppers', value: 'peppers' },
        { label: 'Pineapple', value: 'pineapple' }
      ],
      // minItems and maxItems let an empty value through: required comes first
      toppingsRules: [
        { required: true, message: 'Choose two or three toppings' },
        { minItems: 2 },
        { maxItems: 3 }
      ]
    }
  }
}
</script>
