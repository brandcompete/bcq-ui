<bc-async-form :form-data="validation">
  <!-- the rules check the array of checked values -->
  <bc-checkbox-group
    v-model:value="validation.interests"
    name="interests"
    aria-label="Interests"
    select-all
    :items="['Design', 'Development', 'Marketing', 'Sales']"
    :rules="interestsRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { interests: [] },
      // minItems lets an empty value through: required comes first
      interestsRules: [
        { required: true, message: 'Choose your interests' },
        { minItems: 2, message: 'Choose at least two interests' }
      ]
    }
  }
}
</script>
