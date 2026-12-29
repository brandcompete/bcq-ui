<template>
  <div :class="componentCssClasses" :inert="inert || disabled" :style="componentStyle">
    <slot name="header" :mode="currentMode">
      <component v-if="showTitle" :is="titleTag" :class="[`${baseCss}-title`, 'text-xl', 'font-semibold', 'text-center']">{{ currentLabels[`${currentMode}Title`] }}</component>
    </slot>
    <bc-alert v-if="currentError" color="danger" variant="soft" elevation="none" icon="alert-circle-outline" :size="size" :roundness="roundness" :dismissible="false" :unselectable="false">{{ currentError }}</bc-alert>
    <!-- always rendered: a live region only announces what is added to it -->
    <div role="status" :class="[`${baseCss}-status`]">
      <bc-alert v-if="shownMessage" role="none" color="success" variant="soft" elevation="none" icon="check-circle-outline" :size="size" :roundness="roundness" :dismissible="false" :unselectable="false">{{ shownMessage }}</bc-alert>
    </div>
    <!-- in the order they are shown, so the Tab key follows it -->
    <template v-for="section in sections" :key="section">
      <div v-if="section === 'providers'" role="group" :aria-label="currentLabels.providers" :class="providersCssClasses">
        <div v-for="provider in currentProviders" :key="provider.name" :class="[`${baseCss}-provider`, 'relative']">
          <bc-btn
            v-bind="providerLink(provider)"
            block
            elevation="none"
            :color="provider.color || providerColor"
            :variant="provider.variant || providerVariant"
            :size="size"
            :roundness="roundness"
            :loading="busy === provider.name"
            :disabled="isProviderDisabled(provider)"
            :aria-label="providerLayout === 'list' ? null : providerText(provider)"
            :aria-describedby="provider.name === lastUsed ? `${id}-last-used` : null"
            :title="providerLayout === 'icons' ? providerText(provider) : null"
            @click="onProviderClick(provider, $event)">
            <span :class="[`${baseCss}-provider-content`]">
              <slot name="provider-icon" :provider="provider">
                <img v-if="provider.image" :src="provider.image" alt="" :class="[`${baseCss}-provider-image`]" />
                <bc-icon v-else :name="provider.icon" :provider="provider.iconProvider || iconProvider" :style="providerIconStyle(provider)" />
              </slot>
              <span v-if="providerLayout !== 'icons'" :class="['truncate']">{{ providerLayout === 'grid' ? provider.label : providerText(provider) }}</span>
            </span>
          </bc-btn>
          <span v-if="provider.name === lastUsed" :class="lastUsedCssClasses">
            <span :id="`${id}-last-used`" :class="[providerLayout === 'icons' ? 'sr-only' : null]">{{ currentLabels.lastUsed }}</span>
          </span>
        </div>
      </div>
      <div v-else-if="section === 'divider'" :class="[`${baseCss}-divider`, 'select-none']">{{ currentLabels.divider }}</div>
      <!-- a new form per mode: browsers and password managers read autocomplete when the fields appear -->
      <!-- post: sent before the scripts run (server-side rendering), a GET form would put the password in the address -->
      <bc-async-form v-else :key="currentMode" :ref="setForm" method="post" :name="name" :form-data="formData" :rule-messages="ruleMessages" @submit="onSubmit" @invalid="$emit('invalid', $event)">
        <div :class="[`${baseCss}-fields`]">
          <bc-text-field
            name="username"
            autocomplete="username"
            :type="usernameType"
            :label="usernameLabel"
            :value="currentUsername"
            :rules="currentUsernameRules"
            :icon-left="iconUsername"
            :icon-provider="iconProvider"
            :size="size"
            :roundness="roundness"
            @update:value="setUsername" />
          <bc-text-field
            v-if="hasPassword"
            name="password"
            caps-lock-warning
            :autocomplete="currentMode === 'signup' ? 'new-password' : 'current-password'"
            :type="passwordShown ? 'text' : 'password'"
            :label="currentLabels.password"
            :value="currentPassword"
            :rules="currentPasswordRules"
            :strength-meter="strengthMeter && currentMode === 'signup'"
            :icon-left="iconPassword"
            :icon-provider="iconProvider"
            :size="size"
            :roundness="roundness"
            @update:value="setPassword">
            <template v-slot:right>
              <button type="button" :aria-label="currentLabels.showPassword" :title="passwordShown ? currentLabels.hidePassword : currentLabels.showPassword" :aria-pressed="passwordShown ? 'true' : 'false'" :class="[`${baseCss}-reveal`, 'cursor-pointer']" @click.prevent="passwordShown = !passwordShown">
                <bc-icon :name="passwordShown ? iconHide : iconShow" :provider="iconProvider" />
              </button>
            </template>
          </bc-text-field>
          <bc-text-field
            v-if="hasPassword && confirmPassword && currentMode === 'signup'"
            name="password-confirmation"
            autocomplete="new-password"
            :type="passwordShown ? 'text' : 'password'"
            :label="currentLabels.confirmPassword"
            :value="confirmation"
            :rules="confirmationRules"
            :icon-left="iconPassword"
            :icon-provider="iconProvider"
            :size="size"
            :roundness="roundness"
            @update:value="confirmation = $event" />
          <slot name="fields" :mode="currentMode" :busy="busy !== null" />
          <div v-if="hasRemember || canReset" :class="[`${baseCss}-options`, 'flex', 'align-items-center', 'flex-wrap']">
            <bc-checkbox v-if="hasRemember" name="remember" :size="size" :block="false" :checked="currentRemember" :label="currentLabels.remember" @update:checked="setRemember" />
            <button v-if="canReset" type="button" :disabled="busy !== null" :class="[linkCssClasses, `${baseCss}-forgot`]" @click="switchMode('reset')">{{ currentLabels.forgot }}</button>
          </div>
          <bc-btn type="submit" block elevation="none" :color="color" :variant="variant" :size="size" :roundness="roundness" :loading="busy === FORM" :disabled="disabled || (busy !== null && busy !== FORM)">{{ submitText }}</bc-btn>
        </div>
      </bc-async-form>
    </template>
    <div v-if="modeLink" :class="['text-center']">
      <span v-if="modeLink.text">{{ modeLink.text }}&nbsp;</span>
      <button type="button" :disabled="busy !== null" :class="linkCssClasses" @click="switchMode(modeLink.mode)">{{ modeLink.link }}</button>
    </div>
    <div v-if="$slots.footer" :class="[`${baseCss}-footer`, 'text-center', 'text-xs']">
      <slot name="footer" :mode="currentMode" />
    </div>
  </div>
</template>
<script>
import methods from '../../mixins/methods'
import { toProvider } from './providers'
import BcAlert from '../alert/alert.vue'
import BcAsyncForm from '../async-form/async-form.vue'
import BcBtn from '../btn/btn.vue'
import BcCheckbox from '../checkbox/checkbox.vue'
import BcIcon from '../icon/icon.vue'
import BcTextField from '../text-field/text-field.vue'

const DEFAULT_LABELS = {
  signinTitle: 'Sign in',
  signupTitle: 'Create an account',
  resetTitle: 'Reset your password',
  signinSubmit: 'Sign in',
  signupSubmit: 'Create account',
  resetSubmit: 'Send reset link',
  passwordlessSubmit: 'Email me a link',
  provider: 'Continue with {provider}',
  providers: 'Other ways to continue',
  lastUsed: 'Last used',
  divider: 'or',
  username: 'Username',
  email: 'Email',
  password: 'Password',
  confirmPassword: 'Confirm password',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  passwordsDiffer: 'The passwords do not match',
  remember: 'Remember me',
  forgot: 'Forgot password?',
  signupText: 'No account yet?',
  signupLink: 'Sign up',
  signinText: 'Already have an account?',
  signinLink: 'Sign in',
  back: 'Back to sign in',
  failed: 'Something went wrong, please try again'
}

const MODES = [
  'signin',
  'signup',
  'reset'
]

// what is busy when it isn't a provider (they are known by their name)
const FORM = Symbol('form')

export default {
  name: 'BcAuthForm',
  components: {
    BcAlert,
    BcAsyncForm,
    BcBtn,
    BcCheckbox,
    BcIcon,
    BcTextField
  },
  mixins: [
    methods
  ],
  data () {
    return {
      FORM,
      id: `bc-auth-form-${this.uuid()}`,
      baseCss: this.componentBaseCss('auth-form'),
      // own copies of the v-model props, so the form also works without them
      currentMode: this.mode,
      currentUsername: this.username,
      currentPassword: this.password,
      currentRemember: this.remember,
      currentError: this.error,
      confirmation: '',
      passwordShown: false,
      // the message of the last authenticate() result
      resultMessage: null,
      // what waits for its promise: FORM, a provider's name or null
      pending: null,
      // numbers the attempts: the answer of a cancelled one is ignored
      attempt: 0
    }
  },
  emits: [
    'connect',
    'failure',
    'invalid',
    'submit',
    'success',
    'update:error',
    'update:mode',
    'update:password',
    'update:remember',
    'update:username'
  ],
  watch: {
    mode (mode) {
      if (mode !== this.currentMode) {
        this.setMode(mode)
      }
    },
    username (username) {
      this.currentUsername = username
    },
    password (password) {
      this.currentPassword = password
    },
    remember (remember) {
      this.currentRemember = remember
    },
    error (error) {
      this.currentError = error
    }
  },
  computed: {
    currentLabels () {
      return {
        ...DEFAULT_LABELS,
        ...this.appDefault('labels'),
        ...this.labels
      }
    },
    currentProviders () {
      return this.providers.map(toProvider)
    },
    // a password can't be reset with a provider
    hasProviders () {
      return this.currentProviders.length > 0 && this.currentMode !== 'reset'
    },
    hasForm () {
      return this.credentials || this.currentMode === 'reset'
    },
    sections () {
      const sections = [
        this.hasProviders ? 'providers' : null,
        this.hasProviders && this.hasForm ? 'divider' : null,
        this.hasForm ? 'form' : null
      ].filter(Boolean)
      return this.providerPosition === 'bottom' ? sections.reverse() : sections
    },
    hasPassword () {
      return !this.passwordless && this.currentMode !== 'reset'
    },
    hasRemember () {
      return this.rememberMe && this.currentMode === 'signin'
    },
    canReset () {
      return this.hasPassword && this.currentMode === 'signin' && this.modes.includes('reset')
    },
    // the link below to the other mode
    modeLink () {
      const labels = this.currentLabels
      if (this.currentMode === 'signin') {
        return this.modes.includes('signup') ? { mode: 'signup', text: labels.signupText, link: labels.signupLink } : null
      }
      if (!this.modes.includes('signin')) {
        return null
      }
      return this.currentMode === 'reset' ? { mode: 'signin', link: labels.back } : { mode: 'signin', text: labels.signinText, link: labels.signinLink }
    },
    usernameLabel () {
      return this.usernameType === 'email' ? this.currentLabels.email : this.currentLabels.username
    },
    submitText () {
      return this.currentLabels[this.passwordless && this.currentMode === 'signin' ? 'passwordlessSubmit' : `${this.currentMode}Submit`]
    },
    currentUsernameRules () {
      return [
        'required',
        ...(this.usernameType === 'email' ? ['email'] : []),
        ...this.usernameRules
      ]
    },
    // only for new passwords: an existing one may be older than the rules
    currentPasswordRules () {
      return [
        'required',
        ...(this.currentMode === 'signup' ? this.passwordRules : [])
      ]
    },
    confirmationRules () {
      return [
        'required',
        value => value === this.currentPassword || this.currentLabels.passwordsDiffer
      ]
    },
    // only what the current mode asks for
    formData () {
      return {
        mode: this.currentMode,
        username: this.currentUsername,
        ...(this.hasPassword ? { password: this.currentPassword } : null),
        ...(this.hasRemember ? { remember: this.currentRemember } : null)
      }
    },
    busy () {
      if (this.pending !== null) {
        return this.pending
      }
      return this.loading === true ? FORM : this.loading || null
    },
    shownMessage () {
      return this.resultMessage || this.message
    },
    componentStyle () {
      return {
        maxWidth: this.maxWidth
      }
    },
    componentCssClasses () {
      return [
        this.baseCss,
        this.disabled && !this.inert ? 'disabled' : null,
        this.makeFontSize(this.size),
        'mx-auto',
        'w-full'
      ]
    },
    providersCssClasses () {
      return [
        `${this.baseCss}-providers`,
        `${this.baseCss}-providers-${this.providerLayout}`
      ]
    },
    lastUsedCssClasses () {
      return [
        `${this.baseCss}-last-used`,
        this.providerLayout === 'icons' ? `${this.baseCss}-last-used-dot` : null,
        this.makeUiColorVariant(this.color, 'solid'),
        'absolute',
        'border-round-full',
        'pointer-events-none',
        'select-none'
      ]
    },
    linkCssClasses () {
      return [
        `${this.baseCss}-link`,
        'cursor-pointer',
        'font-semibold'
      ]
    }
  },
  props: {
    // (data) => Promise: signs in, signs up or sends the link; the form is busy until it settles
    authenticate: {
      type: Function
    },
    brandColors: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: 'primary'
    },
    confirmPassword: {
      type: Boolean,
      default: false
    },
    // (provider) => Promise: e.g. opens the provider's popup
    connectProvider: {
      type: Function
    },
    credentials: {
      type: Boolean,
      default: true
    },
    disabled: {
      type: Boolean,
      default: false
    },
    error: {
      type: String
    },
    iconHide: {
      type: String,
      default: 'eye-off'
    },
    iconPassword: {
      type: String,
      default: 'lock-outline'
    },
    iconProvider: {
      type: String,
      default: 'mdi'
    },
    iconShow: {
      type: String,
      default: 'eye'
    },
    iconUsername: {
      type: String,
      default: 'account-outline'
    },
    inert: {
      type: Boolean,
      default: false
    },
    labels: {
      type: Object,
      default () {
        return {}
      }
    },
    lastUsed: {
      type: String
    },
    // true: the form is busy, a provider's name: that provider is
    loading: {
      type: [
        Boolean,
        String
      ],
      default: false
    },
    maxWidth: {
      type: String,
      default: '24rem'
    },
    message: {
      type: String
    },
    mode: {
      type: String,
      default: 'signin',
      validator: value => {
        return MODES.includes(value)
      }
    },
    // the modes the user can switch to
    modes: {
      type: Array,
      default () {
        return ['signin']
      },
      validator: value => {
        return value.every(mode => MODES.includes(mode))
      }
    },
    name: {
      type: String
    },
    password: {
      type: String,
      default: ''
    },
    passwordless: {
      type: Boolean,
      default: false
    },
    passwordRules: {
      type: Array,
      default () {
        return [{ minLength: 8 }]
      }
    },
    providerColor: {
      type: String,
      default: 'secondary'
    },
    providerLayout: {
      type: String,
      default: 'list',
      validator: value => {
        return [
          'list',
          'grid',
          'icons'
        ].includes(value)
      }
    },
    providerPosition: {
      type: String,
      default: 'top',
      validator: value => {
        return [
          'top',
          'bottom'
        ].includes(value)
      }
    },
    providers: {
      type: Array,
      default () {
        return []
      }
    },
    providerVariant: {
      type: String,
      default: 'outline'
    },
    remember: {
      type: Boolean,
      default: false
    },
    rememberMe: {
      type: Boolean,
      default: false
    },
    roundness: {
      type: String,
      default: 'sm'
    },
    ruleMessages: {
      type: Object,
      default () {
        return {}
      }
    },
    showTitle: {
      type: Boolean,
      default: true
    },
    size: {
      type: String,
      default: 'sm'
    },
    strengthMeter: {
      type: Boolean,
      default: false
    },
    titleTag: {
      type: String,
      default: 'h2'
    },
    username: {
      type: String,
      default: ''
    },
    usernameRules: {
      type: Array,
      default () {
        return []
      }
    },
    usernameType: {
      type: String,
      default: 'text',
      validator: value => {
        return [
          'text',
          'email'
        ].includes(value)
      }
    },
    variant: {
      type: String,
      default: 'solid'
    }
  },
  methods: {
    // the browser's own checks (the email type's) would stop the submit event before the rules run and show a bubble
    // in the browser's language; <bc-async-form>'s novalidate would turn the rules off too
    setForm (form) {
      this.form = form
      if (form) {
        form.$el.querySelector('form').noValidate = true
      }
    },
    // checks the fields and shows their messages; resolves to whether all are valid
    validate () {
      return this.form ? this.form.validate() : Promise.resolve(true)
    },
    resetValidation () {
      if (this.form) {
        this.form.resetValidation()
      }
    },
    // the first field, or the first provider without a form
    focus () {
      const element = this.$el.querySelector('input:not([type="hidden"])') || this.$el.querySelector(`.${this.baseCss}-provider .bc-btn`)
      if (element) {
        element.focus()
      }
    },
    // stops waiting for the running attempt, e.g. when the provider's popup was closed; its answer is ignored
    cancel () {
      this.attempt++
      this.pending = null
    },
    setUsername (username) {
      this.currentUsername = username
      this.$emit('update:username', username)
    },
    setPassword (password) {
      this.currentPassword = password
      this.$emit('update:password', password)
    },
    setRemember (remember) {
      this.currentRemember = remember
      this.$emit('update:remember', remember)
    },
    setError (error) {
      if (error !== this.currentError) {
        this.currentError = error
        this.$emit('update:error', error)
      }
    },
    // the username stays, passwords don't
    setMode (mode) {
      this.cancel()
      this.currentMode = mode
      this.confirmation = ''
      this.passwordShown = false
      this.resultMessage = null
      if (this.currentPassword) {
        this.setPassword('')
      }
      this.setError(undefined)
    },
    // the clicked link is gone in the new mode: the focus goes to the first field
    switchMode (mode) {
      this.setMode(mode)
      this.$emit('update:mode', mode)
      this.$nextTick(() => this.focus())
    },
    providerText (provider) {
      return this.currentLabels.provider.replace('{provider}', () => provider.label)
    },
    // a provider with a href is a real link, for sign-ins that start on the server
    providerLink (provider) {
      return provider.href ? { tag: 'a', href: provider.href } : {}
    },
    providerIconStyle (provider) {
      const variant = provider.variant || this.providerVariant
      // on a solid button the brand's color may not be visible
      return this.brandColors && provider.brandColor && variant !== 'solid' ? { color: provider.brandColor } : null
    },
    isProviderDisabled (provider) {
      return this.disabled || Boolean(provider.disabled) || (this.busy !== null && this.busy !== provider.name)
    },
    onProviderClick (provider, $event) {
      // links can't be disabled, and a loading button still takes the enter key
      if (this.busy !== null || this.isProviderDisabled(provider)) {
        $event.preventDefault()
        return
      }
      this.clearFeedback()
      this.$emit('connect', provider)
      if (this.connectProvider && !provider.href) {
        this.run(provider.name, { mode: this.currentMode, provider: provider.name }, () => this.connectProvider(provider))
      }
    },
    onSubmit (data) {
      if (this.busy !== null || this.disabled) {
        return
      }
      this.clearFeedback()
      // browsers offer to save the password only from a password field
      this.passwordShown = false
      const credentials = { ...data }
      this.$emit('submit', credentials)
      if (this.authenticate) {
        this.run(FORM, { mode: this.currentMode, provider: null }, () => this.authenticate(credentials))
      }
    },
    clearFeedback () {
      this.resultMessage = null
      this.setError(undefined)
    },
    // the action is called at once, within the click: browsers block popups opened later
    run (name, context, action) {
      const attempt = ++this.attempt
      this.pending = name
      new Promise(resolve => resolve(action())).then(result => {
        if (attempt === this.attempt) {
          this.pending = null
          // only an object's message: a plain string may be a token
          this.resultMessage = (result && typeof result.message === 'string' && result.message) || null
          this.$emit('success', { ...context, result })
        }
      }, error => {
        if (attempt === this.attempt) {
          this.pending = null
          // rejected without a reason: cancelled by the user, nothing to report
          if (error !== undefined && error !== null) {
            this.setError((typeof error === 'string' ? error : error.message) || this.currentLabels.failed)
            this.$emit('failure', { ...context, error })
          }
        }
      })
    }
  }
}
</script>
<style>
.bc-auth-form,
.bc-auth-form .bc-auth-form-fields
{
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* the live region is there without a message too, but takes no gap */
.bc-auth-form .bc-auth-form-status:empty
{
  position: absolute;
}

.bc-auth-form .bc-auth-form-title
{
  margin: 0;
}

.bc-auth-form .bc-auth-form-providers
{
  display: grid;
  gap: 0.75rem;
}

.bc-auth-form .bc-auth-form-providers-grid
{
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr));
}

.bc-auth-form .bc-auth-form-providers-icons
{
  grid-template-columns: repeat(auto-fit, minmax(3rem, 1fr));
}

.bc-auth-form .bc-auth-form-provider
{
  min-width: 0;
}

.bc-auth-form .bc-auth-form-provider-content
{
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5em;
  max-width: 100%;
  vertical-align: middle;
}

.bc-auth-form .bc-auth-form-provider-image
{
  width: 1.5em;
  height: 1.5em;
  object-fit: contain;
}

.bc-auth-form .bc-auth-form-last-used
{
  top: -0.5rem;
  right: 0.5rem;
  padding: 0.125rem 0.5rem;
  font-size: 0.625rem;
  line-height: 1.2;
}

.bc-auth-form .bc-auth-form-last-used-dot
{
  top: -0.25rem;
  right: -0.25rem;
  width: 0.625rem;
  height: 0.625rem;
  padding: 0;
}

.bc-auth-form .bc-auth-form-divider
{
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.bc-auth-form .bc-auth-form-divider::before,
.bc-auth-form .bc-auth-form-divider::after
{
  content: '';
  flex: 1;
  border-top: 1px solid var(--border-color-light);
}

.bc-app-theme-dark .bc-auth-form .bc-auth-form-divider::before,
.bc-app-theme-dark .bc-auth-form .bc-auth-form-divider::after
{
  border-top-color: var(--border-color-dark);
}

.bc-auth-form .bc-auth-form-options
{
  gap: 0.5rem;
}

/* at the end, also without the checkbox */
.bc-auth-form .bc-auth-form-forgot
{
  margin-left: auto;
}

.bc-auth-form .bc-auth-form-link,
.bc-auth-form .bc-auth-form-reveal
{
  padding: 0;
  border: 0;
  border-radius: 0.125rem;
  background: none;
  color: inherit;
  font-family: inherit;
  font-size: inherit;
  line-height: inherit;
}

.bc-auth-form .bc-auth-form-link
{
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

.bc-auth-form .bc-auth-form-reveal
{
  padding: 0 0.25rem;
}

.bc-auth-form .bc-auth-form-link:focus-visible,
.bc-auth-form .bc-auth-form-reveal:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
}
</style>
