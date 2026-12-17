<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <toolbar :divider="false" :margin="[]" :class="['pt-2', 'px-2']">
          <bc-btn block roundness="sm" @click="toggleLoadingOverlay" :loading="loading" :icon-left="$icons.reload" :title="getLang.showLoadingOverlay(config.visibilityTimeout)" color="discovery">{{ getLang.showLoadingOverlay(config.visibilityTimeout) }}</bc-btn>
        </toolbar>
      </flat-card>
    </bc-grid-col>
    <!-- over one element: contained in a card, and teleported into a form with target -->
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']" :title="config.contained.title">
        <toolbar :margin="[]" :divider="false">
          <bc-grid>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.clock" v-model:value="config.contained.delay" label="delay" :items="mapToDropdownArray(config.contained.delayOptions)" :visible-items="config.contained.delayOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.contained.blur" label="blur" :items="mapToDropdownArray(config.contained.blurOptions)" :visible-items="config.contained.blurOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="12" :sm="12" :xs="12" :class="['p-1', 'flex', 'flex-wrap', 'align-items-end', 'justify-content-center']">
              <!-- not props: a message, or a circular progress in the default slot -->
              <bc-checkbox :block="false" v-model:checked="config.contained.options[option]" :label="option" v-for="(checked, option) in config.contained.options" :key="option" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid :class="['p-2']">
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-card :class="['h-full']" roundness="md">
              <bc-card-title>{{ config.contained.cardTitle }}</bc-card-title>
              <bc-card-text>
                <bc-btn block roundness="sm" elevation="none" icon-left="reload" :loading="cardLoading" :class="['mb-2']" @click="reloadCard">{{ config.contained.cardButton }}</bc-btn>
                <bc-list>
                  <bc-list-item v-for="report in config.contained.reports" :key="report">
                    <bc-list-item-content>
                      <bc-list-item-content-title>{{ report }}</bc-list-item-content-title>
                    </bc-list-item-content>
                  </bc-list-item>
                </bc-list>
              </bc-card-text>
              <bc-loading-overlay
                contained
                size="2xl"
                :visible="cardLoading"
                :delay="parseInt(config.contained.delay[0], 10)"
                :blur="parseInt(config.contained.blur[0], 10)"
                :message="config.contained.options.message ? config.contained.cardMessage : undefined"
                @shown="log('@shown', 'bc-loading-overlay', 'card')"
                @hidden="log('@hidden', 'bc-loading-overlay', 'card')">
                <template v-if="config.contained.options['progress-slot']" v-slot:default>
                  <bc-circular-progress :value="progress" show-value size="lg" />
                </template>
              </bc-loading-overlay>
            </bc-card>
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <form id="loading-overlay-demo-form" :class="['h-full', 'p-3', 'loading-overlay-demo-form']" @submit.prevent="saveForm">
              <bc-heading tag="h3" font-size="md" :margin="[]" :class="['mb-2']">{{ config.contained.formTitle }}</bc-heading>
              <bc-text-field v-model:value="form.name" :label="config.contained.fieldName" :class="['mb-2']" />
              <bc-text-field v-model:value="form.email" :label="config.contained.fieldEmail" type="email" :class="['mb-2']" />
              <bc-btn block type="submit" roundness="sm" elevation="none" color="success" :loading="formSaving">{{ config.contained.formButton }}</bc-btn>
            </form>
            <!-- outside the form in the markup, shown inside it -->
            <bc-loading-overlay
              target="#loading-overlay-demo-form"
              size="2xl"
              :visible="formSaving"
              :delay="parseInt(config.contained.delay[0], 10)"
              :blur="parseInt(config.contained.blur[0], 10)"
              :message="config.contained.options.message ? config.contained.formMessage : undefined" />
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
  name: 'PageBcLoadingOverlay',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      loading: false,
      config: null,
      cardLoading: false,
      progress: 0,
      formSaving: false,
      form: {
        name: 'Anna Berg',
        email: 'anna@example.com'
      }
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    clearInterval(this.progressTimer)
  },
  methods: {
    toggleLoadingOverlay () {
      this.showLoadingOverlay()
      this.loading = true
      this.sleep(this.config.visibilityTimeout * 1000).then(() => {
        this.hideLoadingOverlay()
        this.loading = false
      })
    },
    // three seconds, the progress counting up for the progress-slot option
    reloadCard () {
      this.cardLoading = true
      this.progress = 0
      clearInterval(this.progressTimer)
      this.progressTimer = setInterval(() => {
        this.progress = Math.min(100, this.progress + 5)
      }, 150)
      this.sleep(3000).then(() => {
        clearInterval(this.progressTimer)
        this.cardLoading = false
      })
    },
    saveForm () {
      this.formSaving = true
      this.sleep(2000).then(() => {
        this.formSaving = false
      })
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
.loading-overlay-demo-form
{
  border: solid 1px rgba(127, 127, 127, 0.25);
  border-radius: 0.375rem;
}
</style>
