<bc-async-form :form-data="validation">
  <!-- the rules check the whole number, e.g. +4915123456789 -->
  <bc-phone-input v-model:value="validation.phone" :numbering="numbering" country="DE" name="phone" label="Phone" :rules="phoneRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
import { PHONE_COUNTRIES } from '@martin.ivanov.brandcompete/bcq-ui/phone-countries'

export default {
  data () {
    return {
      numbering: PHONE_COUNTRIES,
      validation: { phone: '' },
      phoneRules: [
        { required: true, message: 'Enter your phone number' },
        value => /^\+(49|43|41)/.test(value) || 'We only call Germany, Austria and Switzerland'
      ]
    }
  }
}
</script>
