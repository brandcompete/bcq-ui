<bc-image-cropper
  :image="String | File | Blob"
  v-model:crop="Object"
  :aspect-ratio="Number | String"
  :shape="String"
  :grid="Boolean"
  :height="String"
  :max-zoom="Number"
  :straighten="Boolean"
  :controls="Boolean"
  :downloadable="Boolean"
  :format="String"
  :quality="Number"
  :output-width="Number"
  :background="String"
  :color="String"
  :roundness="String"
  :disabled="Boolean"
  :labels="Object"
  @load="Function"
  @error="Function">
  <template #controls></template>
  <template #empty></template>
</bc-image-cropper>
