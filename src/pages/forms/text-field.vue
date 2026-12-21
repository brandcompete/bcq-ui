<template>
  <bc-grid v-if="config">
    <bc-grid-col>
      <flat-card>
        <toolbar :margin="[]" :divider="false">
          <bc-grid>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="12" :xs="12" :class="gridClasses">
              <bc-dropdown searchable :icon="getTypeOptions.icon" v-model:value="config.type" label="type" :disabled="config.multiline" :items="mapToDropdownArray(Object.keys(config.types))" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="12" :xs="12" :class="gridClasses">
              <bc-dropdown :icon="$icons.icon" v-model:value="config.icon" label="icon" :items="mapToDropdownArray(config.icons)" :visible-items="config.icons.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="6" :sm="12" :xs="12" :class="gridClasses">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="[gridClasses, 'text-left']">
              <bc-checkbox v-model:checked="config.label" label="label" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="[gridClasses, 'text-left']">
              <bc-checkbox v-model:checked="config.hint" label="hint" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="[gridClasses, 'text-left']">
              <bc-checkbox v-model:checked="config.labelsUppercase" label="labels-uppercase" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="[gridClasses, 'text-left']">
              <bc-checkbox v-model:checked="config.clearable" label="clearable" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="[gridClasses, 'text-left']">
              <bc-checkbox v-model:checked="config.error" label="error" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="[gridClasses, 'text-left']">
              <bc-checkbox v-model:checked="config.multiline" label="multiline" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="[gridClasses, 'text-left']">
              <bc-checkbox v-model:checked="config.autoResize" label="auto-resize (if multiline = true)" :disabled="!config.multiline" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="[gridClasses, 'text-left']">
              <bc-checkbox v-model:checked="config.reveal" :disabled="config.type[0] !== 'password'" label="reveal (if type = password)" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <bc-grid-col :class="gridClasses">
            <bc-text-field
              v-model:value="getTypeOptions.value"
              @update:value="onValueUpdate($event)"
              @icon-left-click="onIconLeftClick"
              @icon-right-click="onIconRightClick"
              @keyup="onKey"
              @keydown="onKey"
              @focusin="onFocusIn"
              @focusout="onFocusOut"
              :type="config.type[0]"
              :placeholder="getLang.bcTextFieldLabel(config.type[0])"
              :label="makeLabelOrHint('label')"
              :hint="makeLabelOrHint('hint')"
              :labels-uppercase="config.labelsUppercase"
              :icon-left="setIcon('icon-left')"
              :icon-right="setIcon('icon-right')"
              :multiline="config.multiline"
              :auto-resize="config.autoResize"
              :clearable="config.clearable"
              :reveal="config.reveal"
              :error="config.error"
              :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
              :inert="config.disabledOptionsDropdownSelection[0] === 'inert'">
              <!-- <template v-slot:top>top slot</template>-->
              <!-- <template v-slot:right>right slot</template>-->
              <!-- <template v-slot:bottom>bottom slot</template>-->
              <!-- <template v-slot:left>left slot</template>-->
            </bc-text-field>
            <bc-container :class="['text-center', 'mt-3']">
              <bc-divider :class="['my-2']" />
              <code-chunk>v-model:value: {{ getTypeOptions.value }}</code-chunk>
            </bc-container>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <!-- masks: the same fields, each with its v-model:value and the mask-complete state -->
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.masks }}</bc-heading>
        <bc-grid>
          <bc-grid-col v-for="example in config.masks" :key="example.key" :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-2']">
            <bc-text-field
              v-model:value="maskValues[example.key]"
              @mask-complete="maskComplete[example.key] = $event"
              :mask="example.mask === 'card' ? cardMask : example.mask"
              :mask-case="example.maskCase"
              :mask-placeholder="example.maskPlaceholder"
              :unmasked-value="example.unmaskedValue"
              :type="example.type || 'text'"
              :icon-left="example.icon"
              :label="example.label"
              :hint="maskComplete[example.key] ? getLang.maskComplete : null"
              clearable />
            <bc-container :class="['mt-2', 'text-center']">
              <code-chunk>v-model:value: {{ JSON.stringify(maskValues[example.key] || '') }}</code-chunk>
            </bc-container>
            <bc-container :class="['mt-1', 'opacity-50', 'text-center']" v-text="example.caption" />
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <!-- passwords: the built-in strength estimate, and an own score with translated texts -->
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.textFieldPasswords }}</bc-heading>
        <bc-grid>
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-2']">
            <bc-text-field
              v-model:value="passwords.builtIn"
              @strength-change="strengths.builtIn = $event"
              type="password"
              label="New password"
              icon-left="lock-outline"
              autocomplete="new-password"
              :rules="[{ minStrength: 2 }]"
              validate-on="input"
              strength-meter
              caps-lock-warning
              reveal
              clearable />
            <bc-container :class="['mt-2', 'text-center']">
              <code-chunk>@strength-change: {{ JSON.stringify(strengths.builtIn) }}</code-chunk>
            </bc-container>
            <bc-container :class="['mt-1', 'opacity-50', 'text-center']" v-text="getLang.textFieldStrengthBuiltIn" />
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['p-2']">
            <bc-text-field
              v-model:value="passwords.custom"
              @strength-change="strengths.custom = $event"
              type="password"
              label="Neues Passwort"
              icon-left="lock-outline"
              autocomplete="new-password"
              :strength="lengthStrength"
              :strength-colors="config.lengthColors"
              :labels="config.germanLabels"
              strength-meter
              caps-lock-warning
              clearable />
            <bc-container :class="['mt-2', 'text-center']">
              <code-chunk>@strength-change: {{ JSON.stringify(strengths.custom) }}</code-chunk>
            </bc-container>
            <bc-container :class="['mt-1', 'opacity-50', 'text-center']" v-text="getLang.textFieldStrengthCustom" />
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <validation-demo :description="config.validationDescription" :code-uri="config.validationCode" :form-data="validation" @reset="resetValidationDemo">
      <bc-grid>
        <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12" :class="['p-1']">
          <bc-text-field v-model:value="validation.username" name="username" label="Username" hint="Try admin or root" icon-left="account" validate-on="input" :validate-debounce="400" :rules="usernameRules" />
        </bc-grid-col>
        <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12" :class="['p-1']">
          <bc-text-field v-model:value="validation.email" name="email" type="email" label="Email" icon-left="email-outline" :rules="emailRules" />
        </bc-grid-col>
        <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12" :class="['p-1']">
          <bc-text-field v-model:value="validation.password" name="password" type="password" label="Password" icon-left="lock-outline" validate-on="input" reveal :rules="passwordRules" />
        </bc-grid-col>
      </bc-grid>
    </validation-demo>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'PageBcTextField',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      maskValues: {},
      passwords: {
        builtIn: '',
        custom: ''
      },
      strengths: {
        builtIn: null,
        custom: null
      },
      maskComplete: {},
      validation: {
        username: '',
        email: '',
        password: ''
      },
      usernameRules: [
        'required',
        { minLength: 3 },
        { pattern: '[a-z0-9_]+', message: 'Only lowercase letters, digits and _' },
        // an async rule: a server would answer whether the name is free, here a timeout pretends to
        value => new Promise(resolve => {
          setTimeout(() => {
            resolve(['admin', 'root'].includes(value) ? `${value} is taken` : true)
          }, 500)
        })
      ],
      emailRules: [
        'required',
        'email'
      ],
      passwordRules: [
        'required',
        { minLength: 8 },
        value => /\d/.test(value) || 'Add at least one digit'
      ]
    }
  },
  computed: {
    getTypeOptions () {
      return this.config.types[this.config.type[0]]
    },
    gridClasses () {
      return ['p-1']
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
    resetValidationDemo () {
      this.validation = {
        username: '',
        email: '',
        password: ''
      }
    },
    // card numbers starting with 34 or 37 have 15 digits, grouped 4-6-5
    // an own score: one level per 4 characters, the bar moving with every character
    lengthStrength (value) {
      return Math.min(4, value.length / 4)
    },
    cardMask (text) {
      return /^3[47]/.test(text.replace(/\D/g, '')) ? '#### ###### #####' : '#### #### #### ####'
    },
    makeLabelOrHint (type = 'label') {
      return this.config[type] ? `${this.getLang.type}: ${this.config.type[0]} (${type})` : null
    },
    setIcon (position) {
      const selectedIcon = this.config.icon[0]
      const icon = this.getTypeOptions.icon
      const iconLeft = 'icon-left'
      const iconRight = 'icon-right'
      const iconNone = 'none'
      if (position === iconLeft && selectedIcon === iconLeft) {
        return selectedIcon === iconNone ? null : icon
      } else if (position === iconRight && selectedIcon === iconRight) {
        return selectedIcon === iconNone ? null : icon
      } else {
        return null
      }
    },
    onValueUpdate ($event, textField) {
      this.log('@update:value', 'bc-text-field', 'v-model:value: ', `"${$event}"`, 'type: ', `"${this.config.type[0]}"`, this.getTypeOptions)
    },
    onIconLeftClick ($event) {
      this.log('@icon-left-click', 'bc-text-field', $event)
    },
    onIconRightClick ($event) {
      this.log('@icon-right-click', 'bc-text-field', $event)
    },
    onFocusIn ($event) {
      this.log('@focusin', 'bc-text-field', $event)
    },
    onFocusOut ($event) {
      this.log('@focusout', 'bc-text-field', $event)
    },
    onKey ($event) {
      this.log('@keyup|keydown', 'bc-text-field', {key: $event.key, code: $event.code, keyCode: $event.keyCode}, $event)
    }
  }
}
</script>
