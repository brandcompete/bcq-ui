<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <toolbar :divider="false" :margin="[]">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.layout" v-model:value="config.providerLayout" label="provider-layout" :items="mapToDropdownArray(config.providerLayouts)" :visible-items="config.providerLayouts.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.layout" v-model:value="config.providerPosition" label="provider-position" :items="mapToDropdownArray(config.providerPositions)" :visible-items="config.providerPositions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.providerVariant" label="provider-variant" :items="mapToDropdownArray(getUiColorVariants)" :visible-items="getUiColorVariants.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.usernameType" label="username-type" :items="mapToDropdownArray(config.usernameTypes)" :visible-items="config.usernameTypes.length" />
            </bc-grid-col>
            <bc-grid-col v-for="option in config.options" :key="option" :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config[option]" :label="toKebab(option)" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-4']">
          <bc-auth-form
            v-model:mode="config.mode"
            v-model:username="config.username"
            :modes="config.modes"
            :providers="config.providers"
            :provider-layout="config.providerLayout[0]"
            :provider-position="config.providerPosition[0]"
            :provider-variant="config.providerVariant[0]"
            :color="config.color[0]"
            :size="config.size[0]"
            :username-type="config.usernameType[0]"
            :credentials="config.credentials"
            :passwordless="config.passwordless"
            :remember-me="config.rememberMe"
            :confirm-password="config.confirmPassword"
            :strength-meter="config.strengthMeter"
            :brand-colors="config.brandColors"
            :disabled="config.disabled"
            :last-used="config.lastUsed"
            :authenticate="authenticate"
            :connect-provider="connectProvider"
            @submit="onSubmit"
            @connect="onConnect"
            @success="onSuccess"
            @failure="onFailure"
            @invalid="onInvalid">
            <template v-slot:footer>
              <span :class="['opacity-70']">A demo: nothing is sent. The password "wrong" and GitLab fail.</span>
            </template>
          </bc-auth-form>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12">
      <flat-card>
        <bc-container :class="['text-center', 'small-caps', 'font-semibold', 'lowercase', 'opacity-50', 'pb-1', 'px-1']">Only providers, one of them your own</bc-container>
        <bc-container :class="['p-4']">
          <bc-auth-form :credentials="false" :providers="config.ownProviders" :labels="{ signinTitle: 'Welcome back' }" :connect-provider="connectProvider" @connect="onConnect" />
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
  name: 'PageBcAuthForm',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null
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
    toKebab (name) {
      return name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)
    },
    // stands for a request to a server
    authenticate ({ mode, password }) {
      return this.sleep().then(() => {
        if (password === 'wrong') {
          throw new Error('Wrong username or password')
        }
        return { message: mode === 'reset' || password === undefined ? 'Check your inbox, we sent you a link' : 'You are signed in' }
      })
    },
    // stands for the provider's popup
    connectProvider ({ name, label }) {
      return this.sleep().then(() => {
        if (name === 'gitlab') {
          throw new Error(`${label} could not be reached`)
        }
        return { message: `You are signed in with ${label}` }
      })
    },
    sleep () {
      return new Promise(resolve => setTimeout(resolve, 1000))
    },
    onSubmit ($event) {
      // never log a password
      this.log('@submit', 'bc-auth-form', { ...$event, ...($event.password ? { password: '***' } : null) })
    },
    onConnect ($event) {
      this.log('@connect', 'bc-auth-form', $event)
    },
    onSuccess ($event) {
      this.log('@success', 'bc-auth-form', $event)
    },
    onFailure ({ mode, provider, error }) {
      this.log('@failure', 'bc-auth-form', { mode, provider, error: error.message })
    },
    onInvalid ($event) {
      this.log('@invalid', 'bc-auth-form', $event)
    }
  }
}
</script>
