<bc-scrollspy
  v-model:active="String"
  :color="String"
  :content="String|Object"
  :hash="Boolean"
  :headings="String"
  :items="Array"
  :label="String"
  :labels="Object"
  :offset="Number"
  :scroll-target="String|Object"
  :size="String"
  :smooth="Boolean">
  <template v-slot:item="{ item, active, depth }">
    <!-- content of a link -->
  </template>
</bc-scrollspy>
