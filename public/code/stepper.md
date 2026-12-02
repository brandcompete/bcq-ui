<bc-stepper
  v-model:step="step"
  :actions="Boolean"
  :color="String"
  :complete-color="String"
  :complete-icon="String"
  :disabled="Boolean"
  :editable="Boolean"
  :error-icon="String"
  :finish-icon="String"
  :finish-label="String"
  :font-weight="String"
  :icon-provider="String"
  :inert="Boolean"
  :keep-alive="Boolean"
  :labels-uppercase="Boolean"
  :next-icon="String"
  :next-label="String"
  :non-linear="Boolean"
  :previous-icon="String"
  :previous-label="String"
  :size="String"
  :variant="String"
  :vertical="Boolean"
  @complete="onComplete">
  <bc-stepper-step
    label="Account"
    hint="Email and password"
    :valid="accepted">
    <bc-checkbox v-model:checked="accepted" label="I accept the terms" />
  </bc-stepper-step>
  <bc-stepper-step
    label="Details"
    icon="account"
    :before-leave="({ from, to }) => validateDetails()">
    <bc-lorem-ipsum />
  </bc-stepper-step>
  <bc-stepper-step
    label="Confirm"
    :complete="Boolean"
    :disabled="Boolean"
    :error="Boolean">
    <bc-lorem-ipsum />
  </bc-stepper-step>
</bc-stepper>
