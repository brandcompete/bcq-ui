<template>
  <bc-container :class="['p-4']">
    <bc-model-viewer
      ref="viewer"
      v-model:view="view"
      :engine="engine"
      :src="model"
      label="An axle with two wheels"
      grid
      downloadable
      @load="info = $event"
      @error="info = null" />
    <p v-if="info" :class="['my-3']">{{ info.name }}: {{ info.triangles }} triangles, seen from: {{ view || 'your own angle' }}</p>
    <bc-btn icon-left="arrow-collapse-down" @click="view = 'top'">From the top</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      // the 3D engine isn't part of the component and needs three (npm install three); for the whole app at once:
      // app.use(BcqUi, { defaults: { BcModelViewer: { engine: () => import(...) } } })
      engine: () => import('@martin.ivanov.brandcompete/bcq-ui/model-viewer-engine'),
      // your own file, e.g. in public/, or a URL (its server must allow CORS)
      model: 'https://cdn.jsdelivr.net/gh/brandcompete/bcq-ui@main/public/models/axle.glb',
      view: '3d',
      info: null
    }
  }
}
</script>
