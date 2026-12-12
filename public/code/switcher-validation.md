<bc-async-form :form-data="validation">
  <bc-switcher
    v-model:checked="validation.adult"
    name="adult"
    label="I am over 18"
    :rules="[{ required: true, message: 'You must be over 18' }]" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { adult: false }
    }
  }
}
</script>
