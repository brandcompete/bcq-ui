<template>
  <bc-grid-col :span="12">
    <flat-card :title="getLang.validation">
      <bc-async-form :form-data="formData" autocomplete="off" @submit="onSubmit" @invalid="onInvalid" @reset="onReset">
        <bc-card elevation="none">
          <bc-card-text>
            <p :class="['text-sm', 'mb-2']" v-html="description" />
            <slot />
          </bc-card-text>
          <bc-divider />
          <bc-card-actions :class="['p-1']">
            <!-- the result, then the two buttons in equal columns (below the result on small screens) -->
            <bc-grid :class="['align-items-center']">
              <bc-grid-col :xl="8" :lg="8" :md="6" :sm="12" :xs="12" :class="['p-1']">
                <code-chunk :class="['word-break-all']">{{ result }}</code-chunk>
              </bc-grid-col>
              <bc-grid-col :xl="2" :lg="2" :md="3" :sm="6" :xs="6" :class="['p-1']">
                <bc-btn type="reset" color="danger" block>{{ getLang.reset }}</bc-btn>
              </bc-grid-col>
              <bc-grid-col :xl="2" :lg="2" :md="3" :sm="6" :xs="6" :class="['p-1']">
                <bc-btn type="submit" color="discovery" block>{{ getLang.submit }}</bc-btn>
              </bc-grid-col>
            </bc-grid>
          </bc-card-actions>
        </bc-card>
        <!-- the tags and rules of this demo, as they are written -->
        <syntax-highlight v-if="codeUri" :url="codeUri" language="xml" :margin="['mt-2']" :title="getLang.codeFiles['validation-demo']" />
      </bc-async-form>
    </flat-card>
  </bc-grid-col>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

// a form component's validation demo: its fields with rules (the slot) in a <bc-async-form>, which checks them on
// submitting, and their code (code-uri, public/code/<name>-validation.md, kept in sync with the page by hand); the page
// resets the values on the reset event
export default {
  name: 'ValidationDemo',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      result: ''
    }
  },
  emits: [
    'reset'
  ],
  props: {
    codeUri: {
      type: String
    },
    description: {
      type: String,
      default: ''
    },
    // what the submit event passes on (the page's values)
    formData: {
      type: Object,
      default () {
        return {}
      }
    }
  },
  mounted () {
    this.result = this.getLang.validationIdle
  },
  methods: {
    onSubmit ($event) {
      this.result = `@submit ${JSON.stringify($event)}`
      this.log('@submit', 'bc-async-form', $event)
    },
    onInvalid ($event) {
      this.result = `@invalid ${JSON.stringify($event.map(error => error.message))}`
      this.log('@invalid', 'bc-async-form', $event)
    },
    onReset () {
      this.result = this.getLang.validationIdle
      this.$emit('reset')
    }
  }
}
</script>
