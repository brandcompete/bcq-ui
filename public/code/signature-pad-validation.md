<bc-async-form :form-data="validation">
  <bc-text-field
    v-model:value="validation.name"
    name="name"
    label="Full name"
    :rules="['required']"
    block />
  <bc-signature-pad
    v-model:value="validation.signature"
    name="signature"
    label="Signature"
    :rules="[{ required: true, message: 'Please sign (or type your name)' }]"
    height="160px" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>
