<bc-relative-time
  :absolute-after-days="Number"
  :date-format="Object"
  :format-style="String"
  :just-now="Number"
  :locale="String"
  :max-unit="String"
  :min-unit="String"
  :now="String|Number|Date"
  :numeric="String"
  :refresh="Boolean"
  :tooltip="Boolean"
  :value="String|Number|Date">
  <template v-slot:default="{ text, date, absolute }">
    <!-- the content instead of the text -->
  </template>
</bc-relative-time>
