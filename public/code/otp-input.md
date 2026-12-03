<bc-otp-input
  ref="otp"
  v-model:value="code"
  :autofocus="Boolean"
  :border-width="Number"
  :characters="'numeric' | 'alpha' | 'alphanumeric' | 'any' | RegExp"
  :disabled="Boolean"
  :error="Boolean"
  :field-label="'Character {index} of {length}'"
  :font-size="String"
  :hint="String"
  :inert="Boolean"
  :label="String"
  :labels-uppercase="Boolean"
  :length="Number"
  :mask="Boolean"
  :placeholder="String"
  :readonly="Boolean"
  :roundness="String"
  :separator="String"
  :separators="[3]"
  :size="String"
  :uppercase="Boolean"
  @complete="code => verify(code)">
  <!-- optional, instead of the separator character -->
  <template v-slot:separator="{ index }">
    <bc-icon name="circle-small" />
  </template>
</bc-otp-input>

<!-- after a wrong code: this.$refs.otp.clear() -->
