<bc-checkbox-group
  @update:value="Function"
  v-model:value="Array"
  :block="Boolean"
  :disabled="Boolean"
  icon-checked="String"
  icon-indeterminate="String"
  icon-provider="String"
  icon-unchecked="String"
  :inert="Boolean"
  :items="Array"
  label-font-weight="String"
  :label-uppercase="Boolean"
  :labels="Object"
  :max="Number"
  name="String"
  :select-all="Boolean"
  size="String"
  :vertical="Boolean"
  x-align="String" />

<!-- items -->
<bc-checkbox-group v-model:value="toppings" :select-all="true" :items="[
  'Mushrooms',
  { value: 'olives', label: 'Olives' },
  { value: 'pineapple', label: 'Pineapple', disabled: true }
]" />
