<bc-code-block
  :code="String"
  :copyable="Boolean"
  :elevation="String"
  :font-size="String"
  :highlighter="Function"
  :highlight-lines="[Array, Number, String]"
  :labels="Object"
  :language="String"
  :line-numbers="Boolean"
  :max-height="String"
  :roundness="String"
  :show-language="Boolean"
  :start-line="Number"
  :title="String"
  :wrap="Boolean"
  @copy="Function"
  @highlight-error="Function">
  <template v-slot:header>
    <!-- in place of the title and language -->
  </template>
  <template v-slot:actions>
    <!-- next to the copy button -->
  </template>
</bc-code-block>
