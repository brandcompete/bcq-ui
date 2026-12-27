<bc-transfer
  @update:value="Function"
  @move="Function"
  v-model:value="Array"
  color="String"
  :disabled="Boolean"
  :error="Boolean"
  :filterable="Boolean"
  height="String"
  hint="String"
  icon-add="String"
  icon-checked="String"
  icon-down="String"
  icon-provider="String"
  icon-remove="String"
  icon-search="String"
  icon-unchecked="String"
  icon-up="String"
  :inert="Boolean"
  :items="Array"
  label="String"
  :labels="Object"
  :max="Number"
  name="String"
  :reorderable="Boolean"
  roundness="String"
  :select-all="Boolean"
  size="String"
  :vertical="Boolean" />

<!-- items, with a slot for their content -->
<bc-transfer v-model:value="columns" label="Columns" :items="[
  'Name',
  { value: 'email', label: 'Email', description: 'Work address' },
  { value: 'salary', label: 'Salary', disabled: true }
]">
  <template v-slot:item="{ item, side, checked }">{{ item.label }}</template>
</bc-transfer>
