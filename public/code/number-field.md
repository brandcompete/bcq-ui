<bc-number-field
  v-model:value="Number"
  :block="Boolean"
  :clearable="Boolean"
  :controls="String"
  :disabled="Boolean"
  :error="Boolean"
  :format-options="Object"
  :hint="String"
  :icon="String"
  :icon-decrement="String"
  :icon-increment="String"
  :icon-provider="String"
  :inert="Boolean"
  :label="String"
  :labels="Object"
  :labels-uppercase="Boolean"
  :large-step="Number"
  :locale="String"
  :max="Number"
  :min="Number"
  :name="String"
  :placeholder="String"
  :prefix="String"
  :readonly="Boolean"
  :roundness="String"
  :rules="Array"
  :size="String"
  :step="Number"
  :suffix="String"
  :text-field-props="Object"
  :validate-debounce="Number"
  :validate-on="String"
  :width="String"
  :x-align="String"
  @change="Function" />

<!-- examples -->
<bc-number-field v-model:value="quantity" label="Quantity" :min="1" :max="99" controls="split" x-align="center" />
<bc-number-field v-model:value="price" label="Price" :min="0" :step="0.5" :format-options="{ style: 'currency', currency: 'EUR' }" />
<bc-number-field v-model:value="discount" label="Discount" :min="0" :max="1" :step="0.05" :format-options="{ style: 'percent' }" />
<bc-number-field v-model:value="weight" label="Weight" suffix="kg" :step="0.1" locale="de-DE" />
