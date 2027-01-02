<bc-lightbox
  v-model:slide="Number"
  v-model:visible="Boolean"
  :arrows="Boolean"
  :downloadable="Boolean"
  :items="Array"
  :label="String"
  :labels="Object"
  :loop="Boolean"
  :loupe="Boolean"
  :max-zoom="Number"
  :persistent="Boolean"
  :show-counter="Boolean"
  :teleport-to="String|Boolean"
  :thumbnails="Boolean"
  :transition="String"
  :z-index="Number"
  :zoomable="Boolean">
  <template v-slot:activator="{ open, visible }">
    <!-- opens the lightbox: open(index) -->
  </template>
  <template v-slot:item="{ item, index, active }">
    <!-- your own content instead of the image -->
  </template>
  <template v-slot:caption="{ item, index }">
    <!-- text under the image -->
  </template>
  <template v-slot:toolbar="{ item, index }">
    <!-- more buttons -->
  </template>
</bc-lightbox>
