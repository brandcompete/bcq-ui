<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.selectedVariant" label="selected-variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.disabled" v-model:value="config.disabledOptionsDropdownSelection" label="disabled, readonly or inert" :items="mapToDropdownArray(config.disabledOptionsDropdown)" :visible-items="config.disabledOptionsDropdown.length" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.codeView" label="code-view" :block="false" :class="['mr-3']" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.resizable" label="resizable" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-editor
            v-model:value="config.value"
            hint="Select text and use the toolbar, or the shortcuts in the buttons' tooltips. Alt+F10 goes to the toolbar."
            placeholder="Write something…"
            :code-view="config.codeView"
            :resizable="config.resizable"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :selected-variant="config.selectedVariant[0]"
            :disabled="config.disabledOptionsDropdownSelection[0] === 'disabled'"
            :readonly="config.disabledOptionsDropdownSelection[0] === 'readonly'"
            :inert="config.disabledOptionsDropdownSelection[0] === 'inert'"
            :load-images="loadImages"
            @update:value="onUpdateValue"
            @change="log('@change', 'bc-editor', $event)"
            @upload-image="onUploadImage" />
          <p :class="['text-sm', 'font-semibold', 'mt-4', 'mb-1']">v-model:value</p>
          <pre :class="['editor-demo-value', 'text-xs', 'p-2', 'border-round-md']">{{ config.value }}</pre>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]" title="Own toolbar with a user-defined tool">
        <bc-container :class="['p-3']">
          <bc-editor v-model:value="config.short" :toolbars="shortToolbars" min-height="120px" placeholder="A comment…" @tool="log('@tool', 'bc-editor', $event.name)" />
          <syntax-highlight :data="toCode({ toolbars: shortToolbars })" language="javascript" highlight-plain-text title="toolbars" :margin="['mt-4']" />
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]" title="Translated through labels (German)">
        <bc-container :class="['p-3']">
          <bc-editor v-model:value="config.translated" :toolbars="translatedToolbars" :labels="germanLabels" min-height="120px" placeholder="Schreiben Sie etwas…" />
          <syntax-highlight :data="toCode({ toolbars: translatedToolbars, labels: germanLabels })" language="javascript" highlight-plain-text title="toolbars and labels" :margin="['mt-4']" />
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
  name: 'PageBcEditor',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      translatedToolbars: [
        { items: ['undo', 'redo'] },
        { items: ['bold', 'italic', 'underline'] },
        { items: ['bullet-list', 'ordered-list'] },
        { items: ['case'] },
        { items: ['link', 'characters'] }
      ],
      // tools: the tool names (buttons, hints, dropdown names), cases: the letter case items, the rest: dialogs and screen reader texts
      germanLabels: {
        tools: {
          undo: 'Rückgängig',
          redo: 'Wiederholen',
          bold: 'Fett',
          italic: 'Kursiv',
          underline: 'Unterstrichen',
          'bullet-list': 'Aufzählung',
          'ordered-list': 'Nummerierte Liste',
          case: 'Groß-/Kleinschreibung',
          link: 'Link einfügen',
          characters: 'Sonderzeichen'
        },
        cases: {
          upper: 'GROSSBUCHSTABEN',
          lower: 'kleinbuchstaben',
          title: 'Erster Buchstabe Groß',
          sentence: 'Wie im Satz'
        },
        toolbar: 'Formatierung',
        area: 'Text',
        linkTitle: 'Link',
        linkUrl: 'Adresse',
        linkText: 'Text',
        linkTarget: 'Öffnen in',
        linkTargetSelf: 'Demselben Fenster',
        linkTargetBlank: 'Einem neuen Fenster',
        linkPreview: 'Vorschau',
        linkInsert: 'Einfügen',
        linkUpdate: 'Ändern',
        linkRemove: 'Link entfernen',
        charactersTitle: 'Sonderzeichen',
        more: 'Weitere Werkzeuge'
      },
      shortToolbars: [
        { items: ['bold', 'italic', 'strike'] },
        { items: ['bullet-list', 'ordered-list', 'link'] },
        {
          items: [{
            name: 'date',
            icon: 'calendar-today',
            label: 'Insert today\'s date',
            shortcut: 'mod+shift+d',
            action: editor => editor.insertText(new Date().toLocaleDateString())
          }]
        }
      ]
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
    // the props as code: JSON, with functions (a tool's action) written out as their source
    toCode (value) {
      const functions = []
      const json = JSON.stringify(value, (key, item) => {
        if (typeof item === 'function') {
          functions.push(item.toString())
          return `__function_${functions.length - 1}__`
        }
        return item
      }, 2)
      return json.replace(/"__function_(\d+)__"/g, (match, index) => functions[parseInt(index, 10)])
    },
    onUpdateValue ($event) {
      this.log('@update:value', 'bc-editor', this.htmlToEntity($event))
    },
    // the image library: a list from the server (here: some of this site's thumbnails, after a short wait)
    loadImages () {
      return new Promise(resolve => {
        setTimeout(() => resolve(this.config.images.map(name => ({ src: `/images/thumbnails/${name}.png`, name }))), 400)
      })
    },
    // an app uploads the file to its server and inserts the returned URL; the demo reads it as a data URL instead
    onUploadImage ({ file, insert }) {
      this.log('@upload-image', 'bc-editor', file.name)
      const reader = new FileReader()
      reader.onload = () => insert(reader.result)
      reader.readAsDataURL(file)
    }
  }
}
</script>
<style>
.editor-demo-value
{
  max-height: 200px;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-all;
  background: rgba(127, 127, 127, 0.12);
}
</style>
