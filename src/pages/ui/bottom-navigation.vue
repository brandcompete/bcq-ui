<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.labelVisibility" label="label-visibility" :items="mapToDropdownArray(config.labelVisibilities)" :visible-items="config.labelVisibilities.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.badges" label="badges" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.activeIcons" label="active icons" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.border" label="border" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.hideOnScroll" label="hide-on-scroll" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid :class="['p-2']">
          <!-- a phone-sized frame: the content scrolls, the bar stays at the bottom (fixed would cover this page) -->
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2', 'flex', 'justify-content-center']">
            <bc-card elevation="lg" roundness="xl" :class="['bn-demo-phone', 'flex', 'flex-column', 'overflow-hidden']">
              <bc-container :class="['p-3', 'text-lg', 'font-semibold']">{{ currentItem.label }}</bc-container>
              <bc-divider />
              <bc-container id="bn-demo-content" :class="['flex-grow-1', 'overflow-auto', 'p-3', 'text-sm']">
                <p v-for="index in 14" :key="index" :class="['mb-3', 'opacity-70']">{{ currentItem.label }}: item {{ index }}. Scroll down to hide the bar (with hide-on-scroll), up to bring it back.</p>
              </bc-container>
              <bc-bottom-navigation
                v-model:value="current"
                :items="phoneItems"
                :color="config.color[0]"
                :variant="config.variant[0]"
                :label-visibility="config.labelVisibility[0]"
                :border="config.border"
                :hide-on-scroll="config.hideOnScroll"
                scroll-target="#bn-demo-content"
                @update:value="onUpdateValue"
                @select="onSelect" />
            </bc-card>
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <code-chunk>v-model:value: "{{ current }}"</code-chunk>
            <p :class="['text-sm', 'opacity-70', 'my-3']">Three destinations, icons only (label-visibility "never"): the labels become the buttons' accessible names and tooltips.</p>
            <bc-card elevation="none" :class="['overflow-hidden', 'mb-4']">
              <bc-bottom-navigation v-model:value="compact" :items="config.compactItems" :color="config.color[0]" :variant="config.variant[0]" label-visibility="never" height="56px" />
            </bc-card>
            <p :class="['text-sm', 'opacity-70', 'mb-3']">Links: items with <code>to</code> use vue-router when it is installed (this site's pages), <code>href</code> items are plain links. Without a <code>v-model:value</code>, the item matching the current route is active.</p>
            <bc-card elevation="none" :class="['overflow-hidden']">
              <bc-bottom-navigation :items="config.linkItems" :color="config.color[0]" :variant="config.variant[0]" :label-visibility="config.labelVisibility[0]" />
            </bc-card>
          </bc-grid-col>
        </bc-grid>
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
  name: 'PageBcBottomNavigation',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      current: 'home',
      compact: 'map'
    }
  },
  computed: {
    phoneItems () {
      return this.config.items.map(item => ({
        ...item,
        activeIcon: this.config.activeIcons ? item.activeIcon : null,
        badge: this.config.badges ? item.badge : null
      }))
    },
    currentItem () {
      return this.config.items.find(item => item.value === this.current) || this.config.items[0]
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    onUpdateValue ($event) {
      this.log('@update:value', 'bc-bottom-navigation', $event)
    },
    onSelect ($event) {
      this.log('@select', 'bc-bottom-navigation', $event.item.label)
    }
  }
}
</script>
<style>
.bn-demo-phone
{
  width: 360px;
  max-width: 100%;
  height: 560px;
}
</style>
