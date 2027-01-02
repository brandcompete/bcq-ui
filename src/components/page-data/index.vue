<template>
  <bc-grid :class="[baseCss]" v-if="page" data-anchor="page-data">
    <bc-grid-col>
      <!-- looks like the code samples (<bc-code-block>) above it, with a tree in place of the lines -->
      <div :class="[`${baseCss}-block`, 'border-round-md', 'text-sm', 'mb-4']">
        <div :class="[`${baseCss}-header`, 'flex', 'align-items-center']">
          <span :class="['flex-1', 'font-semibold']">{{ getLang.pageData }}</span>
          <bc-copy-btn :text="() => JSON.stringify(page, null, 2)" :icon="$icons.copy" :labels="{ copy: getLang.copy }" color="secondary" variant="ghost" size="xs" />
        </div>
        <bc-divider />
        <!-- the key: what was opened on one page must not stay open on the next -->
        <bc-json-viewer :key="$route.path" :data="page" :expand-depth="2" :aria-label="getLang.pageData" :class="[`${baseCss}-viewer`]" />
      </div>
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
<style>
/* the measures and colors of <bc-code-block> */
.page-data .page-data-block
{
  overflow: hidden;
  border: 1px solid var(--border-color-light);
  background: var(--code-block-background-light);
}

.bc-app-theme-dark .page-data .page-data-block
{
  border-color: var(--border-color-dark);
  background: var(--code-block-background-dark);
}

.page-data .page-data-header
{
  min-height: 2.5rem;
  padding: 0.25rem 0.5rem 0.25rem 0.75rem;
}

.page-data .page-data-viewer
{
  padding: 0.75rem;
}
</style>
