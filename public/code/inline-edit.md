<bc-inline-edit
  @cancel="Function"
  @update:editing="Function"
  @update:value="Function"
  v-model:editing="Boolean"
  v-model:value="Any"
  :actions="Boolean"
  :block="Boolean"
  blur-action="String"
  color="String"
  :disabled="Boolean"
  font-weight="String"
  hint="String"
  icon="String"
  icon-cancel="String"
  icon-provider="String"
  icon-save="String"
  :inert="Boolean"
  label="String"
  :labels="Object"
  :max-length="Number"
  :multiline="Boolean"
  name="String"
  placeholder="String"
  :rules="Array"
  :save="Function"
  size="String"
  type="String" />

<!-- saved on a server first; a rejected Promise keeps the field open and shows its message -->
<bc-inline-edit v-model:value="name" label="Name" :save="value => api.rename(value)" :rules="['required']" />

<!-- another field: choosing saves at once -->
<bc-inline-edit v-model:value="status" label="Status">
  <template v-slot:editor="{ value, save }">
    <bc-dropdown :value="[value]" :items="statuses" @update:value="save($event[0])" />
  </template>
</bc-inline-edit>
