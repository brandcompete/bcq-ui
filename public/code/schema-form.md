<bc-schema-form
  v-model:values="Object"
  :collapsible="Boolean"
  color="String"
  :components="Object"
  :disabled="Boolean"
  :gutter="Number|String"
  :inert="Boolean"
  :labels="Object"
  :reset-button="Boolean"
  :schema="Object"
  :submit-button="Boolean"
  variant="String"
  @submit="Function"
  @invalid="Function"
  @reset="Function">
  <template v-slot:field:<name>="{ fieldName, field, value, update }">a field of your own</template>
  <template v-slot:actions="{ values, disabled }">buttons of your own</template>
</bc-schema-form>
