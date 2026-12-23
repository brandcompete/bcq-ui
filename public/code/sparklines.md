<bc-sparklines
  :color="String"
  :fill="Boolean"
  :fill-opacity="Number"
  :format="Function"
  :height="String"
  :interactive="Boolean"
  :labels="Object"
  :marker-size="Number"
  :markers="String"
  :max="Number"
  :min="Number"
  :point-labels="Array"
  :series="Array"
  :stroke-width="Number"
  :tooltip="Boolean"
  :width="String"
  @hover="Function"
  @select="Function">
  <template v-slot:tooltip="{ value, index, label }">
    <!-- the tooltip content -->
  </template>
</bc-sparklines>
