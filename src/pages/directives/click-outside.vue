<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <!-- options of the directive -->
          <bc-grid :gutter="1">
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox :block="false" v-model:checked="focusOption" label="focus" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox :block="false" v-model:checked="includeToggle" label="include the toggle button" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-4', 'flex', 'flex-column', 'align-items-center', 'gap-2', 'click-outside-demo-area']">
          <p :class="['opacity-70', 'text-sm', 'm-0']">Closed from outside {{ count }} time(s)</p>
          <div :class="['click-outside-demo']">
            <bc-btn id="click-outside-demo-toggle" roundness="sm" icon-right="chevron-down" aria-controls="click-outside-demo-menu" :aria-expanded="open ? 'true' : 'false'" @click="open = !open">Account</bc-btn>
            <bc-card
              v-if="open"
              id="click-outside-demo-menu"
              v-click-outside="{ handler: onOutside, include: includeToggle ? ['#click-outside-demo-toggle'] : [], focus: focusOption }"
              roundness="md"
              elevation="lg"
              :border-width="1"
              :class="['click-outside-demo-menu', 'p-1']">
              <bc-btn v-for="item in items" :key="item" block variant="ghost" elevation="none" roundness="sm" :class="['justify-content-start']" @click="open = false">{{ item }}</bc-btn>
            </bc-card>
          </div>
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
  name: 'PageBcClickOutside',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      open: false,
      focusOption: true,
      includeToggle: true,
      count: 0,
      items: ['Profile', 'Settings', 'Sign out']
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    // without include, the toggle's own press closes the menu first, and its click opens it again
    onOutside ($event) {
      this.open = false
      this.count++
      this.log('v-click-outside', $event.type, $event.target)
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    }
  }
}
</script>
<style>
/* room for the open menu */
.click-outside-demo-area
{
  min-height: 13rem;
}

.click-outside-demo
{
  position: relative;
}

.click-outside-demo .click-outside-demo-menu
{
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  min-width: 12rem;
  z-index: 10;
}
</style>
