<bc-highlight
  :text="String"
  :query="String|Array"
  :case-sensitive="Boolean"
  :ignore-accents="Boolean"
  :whole-word="Boolean"
  :split-words="Boolean"
  :min-length="Number"
  v-model:active-index="Number"
  :color="String"
  :variant="String"
  :active-variant="String"
  :roundness="String"
  :tag="String"
  @matches="Function"
  @mark-click="Function">
  <template #mark="{ text, index, term, active }"></template>
</bc-highlight>
