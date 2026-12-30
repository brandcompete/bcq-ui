<template>
  <bc-grid :class="[baseCss]" v-if="page" data-anchor="page-data">
    <bc-grid-col>
      <flat-card :title="getLang.pageData" :margin="['mb-4']">
        <template v-slot:title-controls>
          <bc-copy-btn :text="() => JSON.stringify(page, null, 2)" :icon="$icons.copy" :labels="{ copy: getLang.copy }" color="secondary" variant="ghost" size="xs" />
        </template>
        <!-- the key: what was opened on one page must not stay open on the next -->
        <bc-json-viewer :key="$route.path" :data="page" :expand-depth="2" :aria-label="getLang.pageData" :class="['p-2']" />
      </flat-card>
    </bc-grid-col>
  </bc-grid>
</template>
<script>
import computed from '../../mixins/computed.js'

export default {
  name: 'PageData',
  mixins: [
      computed
  ],
  data () {
    return {
      visible: true,
      baseCss: 'page-data',
    }
  },
  props: {
    page: {
      type: Object
    }
  }
}
</script>
