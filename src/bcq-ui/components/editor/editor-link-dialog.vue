<template>
  <bc-dialog-box :visible="visible" :title="labels.linkTitle" max-width="480px" :content-padding="['p-2']" @update:visible="$emit('update:visible', $event)">
    <form :class="[`${baseCss}-form`]" @submit.prevent="apply">
      <bc-text-field v-model:value="url" :label="labels.linkUrl" type="url" placeholder="https://" block autofocus :class="['mb-3']" />
      <bc-text-field v-model:value="text" :label="labels.linkText" block :class="['mb-3']" />
      <bc-dropdown v-model:value="target" :label="labels.linkTarget" :items="targets" :visible-items="targets.length" block :class="['mb-4']" />
      <!-- equal widths, stacked on narrow screens (.bc-editor-dialog-actions in editor.vue) -->
      <bc-container :class="['bc-editor-dialog-actions']">
        <bc-btn v-if="editing" block type="button" variant="ghost" color="danger" @click="$emit('remove')">{{ labels.linkRemove }}</bc-btn>
        <bc-btn block type="button" variant="outline" icon-left="open-in-new" :disabled="!canPreview" @click="preview">{{ labels.linkPreview }}</bc-btn>
        <bc-btn block type="submit" :disabled="!url.trim()">{{ editing ? labels.linkUpdate : labels.linkInsert }}</bc-btn>
      </bc-container>
    </form>
  </bc-dialog-box>
</template>
<script>
import methods from '../../mixins/methods'
import BcBtn from '../btn/btn.vue'
import BcContainer from '../container/container.vue'
import BcDialogBox from '../dialog-box/dialog-box.vue'
import BcDropdown from '../dropdown/dropdown.vue'
import BcTextField from '../text-field/text-field.vue'
import { isSafeUrl } from './sanitize.js'

// the link dialog of <bc-editor>: registered locally, not exported (no docs page or types of its own)
export default {
  name: 'BcEditorLinkDialog',
  components: {
    BcBtn,
    BcContainer,
    BcDialogBox,
    BcDropdown,
    BcTextField
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('editor-link-dialog'),
      url: '',
      text: '',
      target: ['_self']
    }
  },
  emits: [
    'update:visible',
    'apply',
    'remove'
  ],
  watch: {
    // filled from the link (or the selected text) each time it opens
    visible (value) {
      if (value) {
        this.url = this.link.href || ''
        this.text = this.link.text || ''
        this.target = [this.link.target === '_blank' ? '_blank' : '_self']
      }
    }
  },
  computed: {
    targets () {
      return [
        { value: '_self', label: this.labels.linkTargetSelf },
        { value: '_blank', label: this.labels.linkTargetBlank }
      ]
    },
    editing () {
      return Boolean(this.link.href)
    },
    canPreview () {
      return /^https?:\/\//i.test(this.url.trim())
    }
  },
  props: {
    labels: {
      type: Object,
      required: true
    },
    // { href, text, target } of the link being edited, or { text } of the selection
    link: {
      type: Object,
      default () {
        return {}
      }
    },
    visible: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    apply () {
      const url = this.url.trim()
      if (!url || !isSafeUrl(url)) {
        return
      }
      this.$emit('apply', { href: url, text: this.text, target: this.target[0] })
    },
    preview () {
      if (this.canPreview) {
        window.open(this.url.trim(), '_blank', 'noopener')
      }
    }
  }
}
</script>
