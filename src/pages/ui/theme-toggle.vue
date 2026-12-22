<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.roundness" v-model:value="config.roundness" label="roundness" :items="mapToDropdownArray(config.roundnesses)" :visible-items="config.roundnesses.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12" :class="['align-content-end', 'text-left']">
              <bc-checkbox v-model:checked="config.viewTransition" label="view-transition" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <!-- bound to this site's theme -->
        <bc-container :class="['flex', 'flex-column', 'align-items-center', 'p-4']">
          <bc-theme-toggle
            :dark="siteDark"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :size="config.size[0]"
            :roundness="config.roundness[0]"
            :view-transition="config.viewTransition"
            :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
            :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
            @update:dark="setSiteDark" />
          <p :class="['text-sm', 'opacity-70', 'mt-3']">dark: {{ siteDark }}</p>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.themeToggleLooks }}</bc-heading>
        <bc-container :class="['theme-toggle-demo-looks', 'flex', 'flex-wrap', 'align-items-center', 'justify-content-center', 'p-4']">
          <bc-theme-toggle v-for="item in looks" :key="item.size + item.variant" :dark="siteDark" :size="item.size" :variant="item.variant" :color="item.color" :roundness="item.roundness" view-transition @update:dark="setSiteDark" />
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcThemeToggle',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      // the site's theme, read from bc-app (the header icon switches it too)
      siteDark: false,
      looks: [
        { size: 'xs', variant: 'ghost', color: 'primary', roundness: 'full' },
        { size: 'sm', variant: 'soft', color: 'primary', roundness: 'full' },
        { size: 'md', variant: 'outline', color: 'info', roundness: 'full' },
        { size: 'lg', variant: 'solid', color: 'discovery', roundness: 'lg' },
        { size: 'xl', variant: 'soft', color: 'caution', roundness: 'md' }
      ]
    }
  },
  mounted () {
    this.init()
    const app = document.querySelector('.bc-app')
    if (app) {
      this.readSiteDark()
      this.observer = new MutationObserver(() => this.readSiteDark())
      this.observer.observe(app, { attributes: true, attributeFilter: ['class'] })
    }
  },
  beforeUnmount () {
    if (this.observer) {
      this.observer.disconnect()
    }
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    readSiteDark () {
      this.siteDark = document.querySelector('.bc-app').classList.contains('bc-app-theme-dark')
    },
    // the site's own toggle (App.vue): it also stores the choice; siteDark is set at once, so a view transition
    // sees the new theme rendered in its next tick
    setSiteDark (dark) {
      if (dark !== this.siteDark) {
        this.siteDark = dark
        this.$emitter.emit('theme:toggle')
      }
    }
  }
}
</script>
<style>
.theme-toggle-demo-looks
{
  gap: 16px;
}
</style>
