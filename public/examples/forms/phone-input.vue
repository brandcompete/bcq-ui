<template>
  <bc-container :class="['p-4']">
    <bc-phone-input
      v-model:value="phone"
      v-model:country="country"
      :numbering="numbering"
      label="Phone"
      hint="Paste a number with a dial code, the country follows"
      :preferred-countries="['DE', 'AT', 'CH']"
      clearable
      @change="details = $event" />
    <p :class="['my-3']">Value: {{ phone }}, country: {{ country }}</p>
    <p v-if="details" :class="['my-3']">{{ details.international }} is {{ details.valid ? 'valid' : 'not valid' }}</p>
    <!-- only one country: its dial code, without a list -->
    <bc-phone-input v-model:value="office" :numbering="numbering" label="Office in France" :countries="['FR']" />
  </bc-container>
</template>
<script>
// the countries' data isn't part of the component; for the whole app at once:
// app.use(BcqUi, { defaults: { BcPhoneInput: { numbering: PHONE_COUNTRIES } } })
import { PHONE_COUNTRIES } from '@martin.ivanov.brandcompete/bcq-ui/phone-countries'

export default {
  name: 'PageExample',
  data () {
    return {
      numbering: PHONE_COUNTRIES,
      phone: '+4915123456789',
      country: 'DE',
      details: null,
      office: ''
    }
  }
}
</script>
