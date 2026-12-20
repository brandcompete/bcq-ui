<bc-image-compare
  v-model:position="Number"
  :after="String"
  :after-alt="String"
  :aspect-ratio="String"
  :before="String"
  :before-alt="String"
  :color="String"
  :disabled="Boolean"
  :follow-pointer="Boolean"
  :handle-icon="String"
  :icon-provider="String"
  :inert="Boolean"
  :labels="Object"
  :roundness="String"
  :show-labels="Boolean"
  :step="Number"
  :variant="String"
  :vertical="Boolean"
  @update:position="Function"
  @change="Function">
  <template v-slot:before>
    <!-- content instead of the before image -->
  </template>
  <template v-slot:after>
    <!-- content instead of the after image -->
  </template>
  <template v-slot:handle>
    <!-- the handle's content -->
  </template>
</bc-image-compare>
