<bc-grid
  :cols="Number | String | Object"
  :fill="Boolean"
  :gutter="Number | String"
  :align="String"
  :justify="String"
  :no-gutter="Boolean"
  :wrap="Boolean">
  <bc-grid-col 
    v-for="col in cols" 
    :span="Number | String"
    :align="String"
    :fixed="Boolean"
    :hide-on="Array | String"
    :offset="Number | Object"
    :order="Number | String | Object"
    :xs="Number"
    :sm="Number"
    :md="Number"
    :lg="Number"
    :xl="Number"
    :xxl="Number"
    :width="String">Column content</bc-grid-col>
</bc-grid>
