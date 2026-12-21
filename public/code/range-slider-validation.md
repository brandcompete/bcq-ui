<bc-async-form :form-data="validation">
  <bc-range-slider
    v-model:value="validation.budget"
    name="budget"
    label="Budget"
    hint="In thousands"
    :rules="budgetRules" />
  <bc-range-slider
    v-model:value="validation.hours"
    name="hours"
    label="Opening hours"
    :min="0"
    :max="24"
    :rules="hoursRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { budget: [40, 50], hours: [6, 18] },
      // the rules get both ends as [low, high]
      budgetRules: [
        ([low, high]) => high - low >= 20 || 'Choose a budget range of at least 20'
      ],
      hoursRules: [
        ([start]) => start >= 8 || 'We open at 8 at the earliest'
      ]
    }
  }
}
</script>
