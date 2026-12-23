<bc-mention
  :color="String"
  :debounce="Number"
  :disabled="Boolean"
  :filter="Boolean|Function"
  :highlight="Boolean"
  :icon-provider="String"
  :item-text="Function"
  :item-value="Function"
  :items="Array|Object"
  :labels="Object"
  :load-items="Function"
  :loading="Boolean"
  :max-results="Number"
  :min-chars="Number"
  :placement="String"
  :popover-props="Object"
  :roundness="String"
  :trigger="String|Array"
  :visible-items="Number"
  @select="Function"
  @search="Function"
  @error="Function">
  <!-- the field: single-line or multiline -->
  <bc-text-field v-model:value="String" :multiline="Boolean" />
  <template v-slot:item="{ item, label, segments, active, index, trigger }">
    <!-- a suggestion -->
  </template>
  <template v-slot:loading>
    <!-- while loading -->
  </template>
  <template v-slot:no-results="{ query, trigger }">
    <!-- nothing matches -->
  </template>
</bc-mention>
