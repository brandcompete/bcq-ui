<bc-system-bar
  :battery="Number"
  :buttons="Boolean"
  :buttons-interactive="Boolean"
  :charging="Boolean"
  :color="String"
  :height="Number|String"
  :labels="Object"
  :locale="String"
  :maximized="Boolean"
  :platform="String"
  :signal="Number"
  :theme="String"
  :time="String"
  :title="String"
  :variant="String"
  :wifi="Boolean"
  @close="Function"
  @minimize="Function"
  @maximize="Function">
  <template v-slot:left>
    <!-- after the traffic lights or the time -->
  </template>
  <!-- the middle, instead of the title -->
  <template v-slot:right>
    <!-- before the indicators or the window buttons -->
  </template>
</bc-system-bar>
