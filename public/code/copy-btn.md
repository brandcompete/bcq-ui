<bc-copy-btn
  :block="Boolean"
  :color="String"
  :copied-color="String"
  :copied-duration="Number"
  :copied-icon="String"
  :disabled="Boolean"
  :elevation="String"
  :failed-color="String"
  :failed-icon="String"
  :font-weight="String"
  :icon="String"
  :icon-provider="String"
  :inert="Boolean"
  :label="String"
  :labels="Object"
  :roundness="String"
  :size="String"
  :target="String"
  :text="String|Function"
  :uppercase="Boolean"
  :variant="String"
  @copy="Function"
  @error="Function">
  <template v-slot:default="{ state }">
    <!-- the label instead of label -->
  </template>
</bc-copy-btn>
