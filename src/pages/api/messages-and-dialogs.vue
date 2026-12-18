<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card>
        <bc-grid :class="['p-2']">
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <h3 :class="['text-base', 'font-semibold', 'mt-0', 'mb-3']">Messages</h3>
            <bc-container :class="['flex', 'flex-column', 'gap-2']">
              <bc-btn variant="soft" icon-left="message-text-outline" block @click="showSnackbar">$bcq.snackbar()</bc-btn>
              <bc-btn variant="soft" icon-left="bell-outline" block @click="showNotification">$bcq.notify()</bc-btn>
              <bc-btn variant="soft" icon-left="timer-sand" :loading="loading" block @click="showLoading">$bcq.loading()</bc-btn>
            </bc-container>
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <h3 :class="['text-base', 'font-semibold', 'mt-0', 'mb-3']">Dialogs</h3>
            <bc-segmented-control v-model:value="appearance" :items="appearances" label="appearance" block :class="['mb-3']" />
            <bc-container :class="['flex', 'flex-column', 'gap-2']">
              <bc-btn variant="soft" icon-left="alert-circle-outline" block @click="showAlert">await $bcq.alert()</bc-btn>
              <bc-btn variant="soft" icon-left="help-circle-outline" block @click="askConfirm">await $bcq.confirm()</bc-btn>
              <bc-btn variant="soft" color="danger" icon-left="delete-outline" block @click="askDelete">await $bcq.confirm() (danger)</bc-btn>
              <bc-btn variant="soft" icon-left="form-textbox" block @click="askName">await $bcq.prompt()</bc-btn>
              <bc-btn variant="soft" icon-left="format-list-numbered" block @click="askTwice">two calls at once (queued)</bc-btn>
            </bc-container>
          </bc-grid-col>
          <bc-grid-col :span="12" :class="['p-2', 'text-center']">
            <code-chunk>{{ answer || 'The answers show here' }}</code-chunk>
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

// how long the pretend save shows the loading overlay
const LOADING_TIME = 1500

export default {
  name: 'PageBcMessagesAndDialogs',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      answer: '',
      name: 'Quarterly report',
      loading: false,
      // passed with every call, so the site's one confirm dialog switches its look per call
      appearance: 'default',
      appearances: [
        { value: 'default', label: 'Default' },
        { value: 'macos', label: 'macOS' }
      ]
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    if (this.loading) {
      clearTimeout(this.loadingTimer)
      this.$bcq.loading(false)
    }
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
      })
    },
    showSnackbar () {
      this.$bcq.snackbar('Saved', { color: 'success', autoCloseDelay: 3000 })
    },
    showNotification () {
      this.$bcq.notify({
        title: 'New comment',
        text: 'Anna replied to your message',
        icon: 'comment-outline',
        color: 'info',
        dismissible: true,
        autoCloseDelay: 5000
      })
    },
    showLoading () {
      this.loading = true
      this.$bcq.loading(true, { message: 'Saving...' })
      this.loadingTimer = setTimeout(() => {
        this.$bcq.loading(false)
        this.loading = false
      }, LOADING_TIME)
    },
    showAlert () {
      this.$bcq.alert({
        title: 'Read only',
        message: `"${this.name}" is shared with you to view. Ask its owner for edit access.`,
        appearance: this.appearance
      }).then(() => {
        this.answer = 'alert() → closed'
      })
    },
    askConfirm () {
      this.$bcq.confirm({ message: 'Publish the changes?', appearance: this.appearance }).then(confirmed => {
        this.answer = `confirm() → ${confirmed}`
      })
    },
    askDelete () {
      this.$bcq.confirm({
        title: 'Delete the file?',
        message: `"${this.name}" will be deleted. This can't be undone.`,
        icon: 'delete-outline',
        confirmLabel: 'Delete',
        color: 'danger',
        appearance: this.appearance
      }).then(confirmed => {
        this.answer = `confirm() → ${confirmed}`
      })
    },
    askName () {
      this.$bcq.prompt({
        title: 'Rename',
        label: 'Name',
        value: this.name,
        hint: 'Up to 40 characters',
        rules: ['required', { maxLength: 40 }],
        confirmLabel: 'Rename',
        appearance: this.appearance
      }).then(name => {
        if (name !== null) {
          this.name = name
        }
        this.answer = `prompt() → ${JSON.stringify(name)}`
      })
    },
    askTwice () {
      const appearance = this.appearance
      const first = this.$bcq.confirm({ title: 'First question', message: 'The second one waits until this one is answered.', appearance })
      const second = this.$bcq.confirm({ title: 'Second question', message: 'Asked at the same time as the first.', appearance })
      Promise.all([first, second]).then(answers => {
        this.answer = `confirm(), confirm() → ${answers.join(', ')}`
      })
    }
  }
}
</script>
