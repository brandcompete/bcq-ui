<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(config.sizes)" :visible-items="config.sizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.roundness" v-model:value="config.roundness" label="roundness" :items="mapToDropdownArray(config.roundnesses)" :visible-items="config.roundnesses.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.position" v-model:value="config.xAlign" label="x-align" :items="mapToDropdownArray(config.xAligns)" :visible-items="config.xAligns.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.position" v-model:value="config.yAlign" label="y-align" :items="mapToDropdownArray(config.yAligns)" :visible-items="config.yAligns.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.elevation" v-model:value="config.elevation" label="elevation" :items="mapToDropdownArray(config.elevations)" :visible-items="config.elevations.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.extended" label="extended" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.hideOnScroll" label="hide-on-scroll" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.shrinkOnScroll" label="shrink-on-scroll" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <!-- a small app: the FAB is absolute in the frame, the list scrolls under it (scroll-target) -->
        <bc-container :class="['fab-demo-frame', 'relative', 'overflow-hidden', 'border-round-md', 'mb-3']">
          <div id="fab-demo-scroll" :class="['fab-demo-scroll', 'h-full', 'overflow-auto']">
            <div :class="['fab-demo-header', 'px-3', 'py-2', 'font-semibold']">Inbox</div>
            <div v-for="message in config.messages" :key="message.from" :class="['fab-demo-message', 'flex', 'align-items-center', 'px-3', 'py-2']">
              <bc-avatar icon="account" :color="message.color" variant="soft" size="sm" :class="['mr-2']" />
              <div :class="['min-w-0']">
                <div :class="['font-semibold', 'text-sm']">{{ message.from }}</div>
                <div :class="['text-xs', 'opacity-70', 'truncate']">{{ message.text }}</div>
              </div>
            </div>
          </div>
          <bc-fab
            position="absolute"
            scroll-target="#fab-demo-scroll"
            icon="pencil"
            label="New message"
            :extended="config.extended"
            :hide-on-scroll="config.hideOnScroll"
            :shrink-on-scroll="config.shrinkOnScroll"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :size="config.size[0]"
            :roundness="config.roundness[0]"
            :x-align="config.xAlign[0]"
            :y-align="config.yAlign[0]"
            :elevation="config.elevation[0]"
            :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
            :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
            @click="onClick" />
        </bc-container>
        <p :class="['text-center', 'text-sm', 'opacity-70']">Scroll the inbox to see hide-on-scroll and shrink-on-scroll. Clicks: {{ clicks }}</p>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]" title="Sizes, extended and as a link (position static)">
        <bc-container :class="['fab-demo-row', 'p-3']">
          <bc-fab position="static" size="sm" icon="plus" label="Add" :color="config.color[0]" @click="onClick" />
          <bc-fab position="static" icon="plus" label="Add" :color="config.color[0]" @click="onClick" />
          <bc-fab position="static" size="lg" icon="plus" label="Add" :color="config.color[0]" @click="onClick" />
          <bc-fab position="static" extended icon="cart" label="Checkout" :color="config.color[0]" @click="onClick" />
          <bc-fab position="static" extended icon="gesture-tap-button" label="Speed dial" to="/ui/speed-dial" color="secondary" variant="outline" elevation="none" />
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
  name: 'PageBcFab',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      clicks: 0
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
    onClick ($event) {
      this.clicks++
      this.log('@click', 'bc-fab', $event)
    }
  }
}
</script>
<style>
.fab-demo-frame
{
  height: 380px;
  max-width: 420px;
  margin-left: auto;
  margin-right: auto;
  border: 1px solid var(--border-color-light);
  background: var(--bg-theme-light);
}

.bc-app-theme-dark .fab-demo-frame
{
  border-color: var(--border-color-dark);
  background: var(--bg-theme-dark);
}

.fab-demo-header
{
  position: sticky;
  top: 0;
  z-index: 1;
  border-bottom: 1px solid rgba(127, 127, 127, 0.2);
  background-color: var(--bg-theme-light);
}

.bc-app-theme-dark .fab-demo-header
{
  background-color: var(--bg-theme-dark);
}

.fab-demo-message
{
  border-bottom: 1px solid rgba(127, 127, 127, 0.12);
}

.fab-demo-row
{
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 16px;
}
</style>
