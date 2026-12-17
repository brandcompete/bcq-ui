<bc-app>
  <!-- over the whole app: once, in App.vue, as a child of <bc-app /> -->
  <bc-loading-overlay
    :icon="String"
    :icon-provider="String"
    :labels="Object"
    :size="String"
    :visible="Boolean"
    :z-index="Number" />
</bc-app>

<!-- over one element: placed inside it (contained) or teleported into it (target) -->
<bc-card>
  ...
  <bc-loading-overlay
    @shown="Function"
    @hidden="Function"
    :blur="Number"
    :contained="Boolean"
    :delay="Number"
    :message="String"
    :message-size="String"
    :target="String | Object"
    :visible="Boolean">
    <!-- instead of the spinning icon -->
    <template v-slot:default>...</template>
  </bc-loading-overlay>
</bc-card>
