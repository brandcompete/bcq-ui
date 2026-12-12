<bc-async-form :form-data="validation">
  <!-- the rules get the code as one string -->
  <bc-otp-input
    v-model:value="validation.code"
    name="code"
    label="Verification code"
    :length="6"
    :separators="[3]"
    :rules="codeRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { code: [] },
      codeRules: [
        { required: true, message: 'Enter the code' },
        { minLength: 6, message: 'Enter all 6 digits' },
        // async: a server would check the code, here a timeout pretends to
        value => new Promise(resolve => {
          setTimeout(() => {
            resolve(value === '123456' || 'This code is not valid')
          }, 500)
        })
      ]
    }
  }
}
</script>
