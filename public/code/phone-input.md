<!--
  the countries' data is an import of its own:
  import { PHONE_COUNTRIES } from '@martin.ivanov.brandcompete/bcq-ui/phone-countries'
  or once for the whole app:
  app.use(BcqUi, { defaults: { BcPhoneInput: { numbering: PHONE_COUNTRIES } } })
-->
<bc-phone-input
  v-model:country="String"
  v-model:value="String"
  :autocomplete="String"
  :block="Boolean"
  :clearable="Boolean"
  :color="String"
  :countries="Array"
  :disabled="Boolean"
  :error="Boolean"
  :flags="Boolean"
  :hint="String"
  :icon-open="String"
  :icon-provider="String"
  :icon-search="String"
  :icon-unknown="String"
  :inert="Boolean"
  :label="String"
  :labels="Object"
  :labels-uppercase="Boolean"
  :locale="String"
  :name="String"
  :numbering="Object"
  :placeholder="String"
  :placement="String"
  :preferred-countries="Array"
  :readonly="Boolean"
  :roundness="String"
  :rules="Array"
  :size="String"
  :validate-debounce="Number"
  :validate-number="Boolean"
  :validate-on="String"
  :visible-items="Number"
  :width="String"
  @change="Function"
  @update:country="Function"
  @update:value="Function">
  <template v-slot:country="{ country, dialCode, name }">
    <!-- the content of the country button -->
  </template>
  <template v-slot:item="{ country, name, dialCode, active }">
    <!-- a country in the list -->
  </template>
</bc-phone-input>
