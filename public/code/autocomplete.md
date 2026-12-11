<bc-autocomplete
  v-model:value="String"
  :auto-select-first="Boolean"
  :block="Boolean"
  :clearable="Boolean"
  :color="String"
  :debounce="Number"
  :disabled="Boolean"
  :error="Boolean"
  :filter="Boolean|Function"
  :free-text="Boolean"
  :highlight="Boolean"
  :hint="String"
  :icon="String"
  :icon-provider="String"
  :inert="Boolean"
  :item-text="Function"
  :items="Array"
  :label="String"
  :labels="Object"
  :labels-uppercase="Boolean"
  :load-items="Function"
  :loading="Boolean"
  :max-results="Number"
  :min-chars="Number"
  :name="String"
  :placeholder="String"
  :placement="String"
  :popover-props="Object"
  :readonly="Boolean"
  :roundness="String"
  :size="String"
  :text-field-props="Object"
  :visible-items="Number"
  :width="String"
  @update:value="Function"
  @select="Function"
  @change="Function"
  @search="Function"
  @error="Function">
  <template v-slot:item="{ item, label, segments, active, index }">
    <!-- a suggestion -->
  </template>
  <template v-slot:loading>
    <!-- while loading -->
  </template>
  <template v-slot:no-results="{ query }">
    <!-- nothing matches -->
  </template>
</bc-autocomplete>
