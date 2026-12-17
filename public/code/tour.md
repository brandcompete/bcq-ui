<bc-app>
  <!-- one tour per page or feature, anywhere in the app -->
  <bc-tour
    @finish="Function"
    @skip="Function"
    v-model:step="Number"
    v-model:visible="Boolean"
    :allow-interaction="Boolean"
    :arrow="Boolean"
    :backdrop="Boolean"
    :closable="Boolean"
    :close-on-backdrop="Boolean"
    :color="String"
    :elevation="String"
    :keyboard="Boolean"
    :labels="Object"
    :padding="Number"
    :placement="String"
    :radius="Number"
    :roundness="String"
    :show-progress="Boolean"
    :size="String"
    :steps="Array"
    :teleport-to="String | Boolean"
    :variant="String"
    :width="String"
    :z-index="Number">
    <!-- optional: the panel's content instead of the step's text -->
    <template v-slot:default="{ step, index, total, next, previous, close }">...</template>
    <!-- optional: the buttons -->
    <template v-slot:actions="{ step, index, total, next, previous, close }">...</template>
  </bc-tour>
</bc-app>

<!-- steps -->
const steps = [
  { title: 'Welcome', text: 'A quick tour.' },
  { target: '#search', title: 'Search', text: 'Find any report.', placement: 'bottom-start' },
  { target: '#export', title: 'Exports', text: '...', beforeShow: () => openSettings() }
]
