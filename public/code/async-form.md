<bc-async-form
  :accept-charset="String"
  :action="String"
  :autocomplete="String"
  :disabled="Boolean"
  :enctype="String"
  :inert="Boolean"
  :name="String"
  :form-data="Object"
  :method="String"
  :novalidate="Boolean"
  :rule-messages="Object"
  @submit="Function"
  @invalid="Function"
  @reset="Function">
  <!-- form content -->
  <template v-slot:top>top slot content</template>
  <template v-slot:bottom>bottom slot content</template>
</bc-async-form>
