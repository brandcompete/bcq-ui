<bc-pull-to-refresh
  v-model:refreshing="Boolean"
  :color="String"
  :disabled="Boolean"
  :distance="Number"
  :elevation="String"
  :icon="String"
  :icon-provider="String"
  :labels="Object"
  :max-distance="Number"
  :mouse-pull="Boolean"
  @refresh="Function">
  <template v-slot:indicator="{ progress, ready, refreshing, distance }">
    <!-- the indicator above the content -->
  </template>
  <!-- the content -->
</bc-pull-to-refresh>
