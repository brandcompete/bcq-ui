<template>
  <bc-grid v-if="config">
    <!-- plain inputs with v-model and v-mask, each with its bound value and the mask-complete state -->
    <bc-grid-col :span="12">
      <flat-card>
        <bc-grid>
          <bc-grid-col v-for="example in config.masks" :key="example.key" :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-2']">
            <label :for="`mask-demo-${example.key}`" :class="['block', 'mb-1', 'text-sm']">{{ example.label }}</label>
            <input
              :id="`mask-demo-${example.key}`"
              v-model="values[example.key]"
              v-mask="maskValue(example)"
              @mask-complete="complete[example.key] = $event.detail"
              :type="example.type || 'text'"
              :class="['mask-demo-input', 'w-full']" />
            <bc-container :class="['mt-2', 'text-center']">
              <code-chunk>v-model: {{ JSON.stringify(values[example.key] || '') }}</code-chunk>
              <code-chunk :class="['ml-1']">mask-complete: {{ Boolean(complete[example.key]) }}</code-chunk>
            </bc-container>
            <bc-container :class="['mt-1', 'opacity-50', 'text-center']" v-text="example.caption" />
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
  name: 'PageBcMask',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      values: {},
      complete: {}
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    // card numbers starting with 34 or 37 have 15 digits, grouped 4-6-5
    cardMask (text) {
      return /^3[47]/.test(text.replace(/\D/g, '')) ? '#### ###### #####' : '#### #### #### ####'
    },
    // the directive's value: the pattern alone, or the object form with case and placeholder
    maskValue (example) {
      const mask = example.mask === 'card' ? this.cardMask : example.mask
      if (!example.case && !example.placeholder) {
        return mask
      }
      return {
        mask,
        case: example.case,
        placeholder: example.placeholder
      }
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
.mask-demo-input
{
  box-sizing: border-box;
  padding: 8px 10px;
  border: solid 1px rgba(128, 128, 128, 0.5);
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-variant-numeric: tabular-nums;
}

.mask-demo-input:focus-visible
{
  outline: none;
  box-shadow: 0 0 0 2px currentColor;
}
</style>
