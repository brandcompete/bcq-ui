<bc-async-form :form-data="validation">
  <bc-checkbox
    v-model:checked="validation.terms"
    name="terms"
    label="I accept the terms of use"
    :rules="[{ required: true, message: 'Accept the terms to continue' }]" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { terms: false }
    }
  }
}
</script>
