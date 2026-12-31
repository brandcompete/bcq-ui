<bc-async-form :form-data="validation">
  <!-- the rules check the octal text -->
  <bc-chmod v-model:value="validation.mode" name="mode" label="Permissions" :rules="modeRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { mode: '' },
      modeRules: [
        { required: true, message: 'Set the permissions' },
        // the last digit is for others, 2 is its write bit
        value => !(parseInt(value.slice(-1), 8) & 2) || 'Others must not be able to write'
      ]
    }
  }
}
</script>
