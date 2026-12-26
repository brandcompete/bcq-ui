<bc-fieldset
  ref="fieldset"
  v-model:expanded="Boolean"
  badge="String"
  :collapsible="Boolean"
  color="String"
  description="String"
  :disabled="Boolean"
  elevation="String"
  :error="Boolean|String"
  :focus-accent="Boolean"
  icon="String"
  icon-provider="String"
  :inert="Boolean"
  legend="String"
  roundness="String"
  variant="String"
  @update:expanded="Function">
  <template v-slot:legend>a legend of your own</template>
  <template v-slot:description>a description of your own</template>
  <template v-slot:actions>buttons at the end of the header</template>
  <!-- the fields -->
  <template v-slot:footer>a row under the fields</template>
</bc-fieldset>
