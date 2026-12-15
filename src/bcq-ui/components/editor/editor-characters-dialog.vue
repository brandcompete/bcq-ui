<template>
  <bc-dialog-box :visible="visible" :title="labels.charactersTitle" max-width="560px" :content-padding="['p-2']" @update:visible="$emit('update:visible', $event)">
    <bc-container v-for="(group, groupIndex) in characters" :key="groupIndex" :class="[groupIndex < characters.length - 1 ? 'mb-3' : null]">
      <bc-container :id="`${id}-${groupIndex}`" :class="['text-sm', 'opacity-70', 'mb-1']">{{ group.label }}</bc-container>
      <bc-container role="group" :aria-labelledby="`${id}-${groupIndex}`" :class="[`${baseCss}-grid`]">
        <button
          v-for="character in group.items"
          :key="character"
          type="button"
          :title="describe(character)"
          :aria-label="describe(character)"
          :class="[`${baseCss}-character`]"
          @click="$emit('apply', character)">{{ character === ' ' ? '⍽' : character }}</button>
      </bc-container>
    </bc-container>
  </bc-dialog-box>
</template>
<script>
import methods from '../../mixins/methods'
import BcContainer from '../container/container.vue'
import BcDialogBox from '../dialog-box/dialog-box.vue'

// the special characters dialog of <bc-editor>: registered locally, not exported (no docs page or types of its own)
export default {
  name: 'BcEditorCharactersDialog',
  components: {
    BcContainer,
    BcDialogBox
  },
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('editor-characters-dialog'),
      id: `bc-editor-characters-${this.uuid()}`
    }
  },
  emits: [
    'apply',
    'update:visible'
  ],
  props: {
    characters: {
      type: Array,
      default () {
        return []
      }
    },
    labels: {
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
    // the character and its code point, e.g. '€ U+20AC'; the no-break space by name
    describe (character) {
      const code = `U+${character.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`
      return character === ' ' ? `${this.labels.noBreakSpace || 'No-break space'} ${code}` : `${character} ${code}`
    }
  }
}
</script>
<style>
.bc-editor-characters-dialog-grid
{
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(36px, 1fr));
  gap: 4px;
}

.bc-editor-characters-dialog-character
{
  height: 36px;
  border: 1px solid var(--border-color-light);
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 1.15em;
  cursor: pointer;
}

.bc-app-theme-dark .bc-editor-characters-dialog-character
{
  border-color: var(--border-color-dark);
}

.bc-editor-characters-dialog-character:hover
{
  background: rgba(127, 127, 127, 0.16);
}

.bc-editor-characters-dialog-character:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
}
</style>
