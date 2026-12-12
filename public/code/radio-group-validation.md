<bc-async-form :form-data="validation">
  <bc-radio-group
    v-model:value="validation.plan"
    name="validation-plan"
    aria-label="Plan"
    :rules="[{ required: true, message: 'Choose a plan' }]">
    <bc-radio value="free" label="Free" />
    <bc-radio value="pro" label="Pro" />
    <bc-radio value="team" label="Team" />
  </bc-radio-group>
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { plan: null }
    }
  }
}
</script>
