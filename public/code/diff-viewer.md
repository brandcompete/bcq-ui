<bc-diff-viewer
  :before="String | Number | Boolean | Array | Object"
  :after="String | Number | Boolean | Array | Object"
  :before-label="String"
  :after-label="String"
  :mode="String"
  :unify-below="Number"
  :context="Number"
  :word-diff="Boolean"
  :ignore-whitespace="Boolean"
  :sort-keys="Boolean"
  :line-numbers="Boolean"
  :show-stats="Boolean"
  :added-color="String"
  :removed-color="String"
  :wrap="Boolean"
  :size="String"
  :roundness="String"
  :max-height="String"
  :labels="Object"
  @unfold="Function">
  <template #header="{ added, removed }"></template>
  <template #empty></template>
</bc-diff-viewer>
