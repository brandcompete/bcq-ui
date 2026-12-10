<bc-bottom-sheet
  ref="sheet"
  @update:visible="Function"
  @update:snap="Function"
  v-model:visible="Boolean"
  v-model:snap="Number"
  :backdrop-blur="Boolean"
  :content-padding="Array"
  :dismiss-button="Boolean"
  dismiss-icon="String"
  elevation="String"
  :footer-padding="Array"
  :handle="Boolean"
  icon-provider="String"
  :labels="Object"
  max-height="String"
  max-width="String"
  :modal="Boolean"
  :persistent="Boolean"
  roundness="String"
  :snap-points="Array"
  :swipe-to-close="Boolean"
  :teleport-to="String|Boolean"
  title="String"
  title-font-size="String"
  title-font-weight="String"
  :z-index="Number">
  <template v-slot:header>
    <!-- replaces the title, draggable -->
  </template>
  <!-- default slot: the content, scrolling when taller than the sheet -->
  <template v-slot:footer>
    <!-- fixed at the bottom, e.g. actions -->
  </template>
</bc-bottom-sheet>

<!-- snap points: heights to drag between, % and vh of the viewport height, numbers and 'px' in pixels -->
<bc-bottom-sheet v-model:visible="visible" v-model:snap="snap" :snap-points="['40%', '90%']" title="Details" />
