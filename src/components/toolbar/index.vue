<template>
  <!-- the demo's settings, set apart from the demo itself as a recessed panel -->
  <bc-container role="region" :aria-label="getLang.toolbarTitle" :class="[baseCss, margin]">
    <template v-if="title">
      <bc-container :class="[`${baseCss}-title`, 'text-center', 'small-caps', 'font-semibold', 'lowercase', 'pb-1', 'px-1']">
        <bc-icon :name="$icons.configurator" :class="['mr-1']" />{{ getLang.toolbarTitle }}
      </bc-container>
      <bc-divider />
    </template>
    <bc-table-layout x-align="right">
      <bc-table-layout-cell :class="[padding]">
        <slot />
        <bc-divider v-if="divider" :class="['mt-2']" />
      </bc-table-layout-cell>
    </bc-table-layout>
  </bc-container>
</template>
<script>
import computed from '@/mixins/computed.js'

export default {
  name: 'Toolbar',
  mixins: [
    computed
  ],
  data () {
    return {
      baseCss: 'toolbar',
    }
  },
  props: {
    title: {
      type: Boolean,
      default: true
    },
    xAlign: {
      type: String,
      default: 'right'
    },
    margin: {
      type: Array,
      default () {
        return ['mb-3']
      }
    },
    divider: {
      type: Boolean,
      default: true
    },
    padding: {
      type: Array,
      default () {
        // the controls' grid has gutter="1": its negative margins take 0.25rem of this back
        return ['px-3', 'pb-3']
      }
    }
  }
}
</script>
<style>
/* a recessed panel (a tint over the theme background): the settings are tools, not part of the demo */
.toolbar
{
  background: linear-gradient(rgba(0, 0, 0, .035), rgba(0, 0, 0, .035)), var(--bg-theme-light);
  border-radius: 6px;
  padding-top: 6px;
}

.bc-app-theme-dark .toolbar
{
  background: linear-gradient(rgba(255, 255, 255, .045), rgba(255, 255, 255, .045)), var(--bg-theme-dark);
}

.toolbar .toolbar-title
{
  opacity: .6;
}

/* at the top of a demo card: edge to edge, a line between it and the demo, which then has the card's 0.25rem on every side */
.flat-card .bc-card-text:has(> .toolbar) > .toolbar:first-child
{
  margin: -0.25rem -0.25rem 0.25rem;
  border-radius: 0.375rem 0.375rem 0 0;
  border-bottom: 1px solid var(--border-color-light);
}

.bc-app-theme-dark .flat-card .bc-card-text:has(> .toolbar) > .toolbar:first-child
{
  border-bottom-color: var(--border-color-dark);
}

/* the only content of its card (the demo is elsewhere, e.g. the list page): it fills the card, no gap or line below */
.flat-card .bc-card-text > .toolbar:first-child:last-child,
.bc-app-theme-dark .flat-card .bc-card-text > .toolbar:first-child:last-child
{
  margin-bottom: -0.25rem;
  border-radius: 0.375rem;
  border-bottom: 0;
}
</style>
