<bc-countdown
  :value="String | Number | Date"
  :duration="Number"
  :mode="String"
  :max-unit="String"
  :min-unit="String"
  :label-style="String"
  :hide-empty="Boolean"
  :padded="Boolean"
  :separator="String"
  :animated="Boolean"
  :paused="Boolean"
  :color="String"
  :variant="String"
  :size="String"
  :roundness="String"
  :locale="String"
  :label="String"
  :labels="Object"
  @tick="Function"
  @finish="Function">
  <template #default="{ days, hours, minutes, seconds, remaining, progress, text, finished }"></template>
  <template #finished></template>
</bc-countdown>
