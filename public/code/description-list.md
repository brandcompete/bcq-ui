<bc-description-list
  v-model:items="Array"
  :columns="Number|String"
  :copyable="Boolean"
  :dense="Boolean"
  :divider="Boolean"
  :icon-provider="String"
  :label-weight="String"
  :label-width="Number|String"
  :labels="Object"
  :layout="String"
  :min-column-width="Number|String"
  :save="Function"
  :size="String"
  @edit="Function">
  <template v-slot:label="{ item, index }">
    <!-- the label of every item -->
  </template>
  <template v-slot:value="{ item, index, value, text }">
    <!-- the value of every item -->
  </template>
  <template v-slot:value-status="{ item, index, value, text }">
    <!-- the value of the item named status -->
  </template>
</bc-description-list>
