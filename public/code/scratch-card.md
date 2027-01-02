<bc-scratch-card
  v-model:revealed="Boolean"
  :brush-size="Number"
  :color="String"
  :cover-image="String"
  :disabled="Boolean"
  :elevation="String"
  :inert="Boolean"
  :labels="Object"
  :roundness="String"
  :show-button="Boolean"
  :threshold="Number"
  @progress="Function"
  @reveal="Function"
  @start="Function">
  <template v-slot:default="{ revealed }">
    <!-- what is under the cover -->
  </template>
</bc-scratch-card>
