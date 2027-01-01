<!--
  the 3D engine is an import of its own and needs three in your project (npm install three):
  engine: () => import('@martin.ivanov.brandcompete/bcq-ui/model-viewer-engine')
  or once for the whole app:
  app.use(BcqUi, { defaults: { BcModelViewer: { engine: () => import('@martin.ivanov.brandcompete/bcq-ui/model-viewer-engine') } } })
-->
<bc-model-viewer
  v-model:auto-rotate="Boolean"
  v-model:axes="Boolean"
  v-model:grid="Boolean"
  v-model:upright="Boolean"
  v-model:view="String"
  v-model:wireframe="Boolean"
  :color="String"
  :controls="Boolean"
  :downloadable="Boolean"
  :engine="Function | Object"
  :height="String"
  :label="String"
  :labels="Object"
  :openable="Boolean"
  :roundness="String"
  :show-labels="Boolean"
  :src="String | File | Array"
  :up="String"
  @error="Function"
  @load="Function"
  @progress="Function">
  <template v-slot:empty="{ open }">
    <!-- shown without a model -->
  </template>
  <template v-slot:toolbar="{ loaded }">
    <!-- more buttons -->
  </template>
</bc-model-viewer>
