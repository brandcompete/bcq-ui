<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.gutterSize" label="gutter-size" :items="mapToDropdownArray(config.gutterSizes)" :visible-items="config.gutterSizes.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.horizontal" label="horizontal" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.lazy" label="lazy" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.pushOtherPanes" label="push-other-panes" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.disabled" label="disabled" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="12" :xs="12">
              <bc-btn :icon-left="$icons.replay" :color="config.color[0]" :block="true" @click="$refs.splitter.resetSizes()">resetSizes()</bc-btn>
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-btn :color="config.color[0]" :block="true" @click="togglePane(0)">{{ isCollapsed(0) ? 'expand(0)' : 'collapse(0)' }}</bc-btn>
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-btn :color="config.color[0]" :block="true" @click="togglePane(2)">{{ isCollapsed(2) ? 'expand(2)' : 'collapse(2)' }}</bc-btn>
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid>
          <bc-grid-col :span="12" :class="['p-2']">
            <bc-splitter
              ref="splitter"
              v-model:sizes="sizes"
              :key="`splitter-${config.horizontal}`"
              :color="config.color[0]"
              :gutter-size="parseInt(config.gutterSize[0], 10)"
              :horizontal="config.horizontal"
              :lazy="config.lazy"
              :push-other-panes="config.pushOtherPanes"
              :disabled="config.disabled"
              height="380px"
              :class="['border-1', 'border-solid', 'border-round-md', 'splitter-demo']"
              @resize-end="log('@resize-end', 'bc-splitter', $event)"
              @pane-collapse="log('@pane-collapse', 'bc-splitter', $event)"
              @pane-expand="log('@pane-expand', 'bc-splitter', $event)">
              <bc-splitter-pane v-for="(pane, index) in config.panes" :key="pane.label" :label="pane.label" :size="pane.size" :min="pane.min" :max="pane.max" :collapsible="pane.collapsible" :class="['p-3']">
                <bc-container :class="['text-xs', 'uppercase', 'font-semibold', 'mb-2', 'opacity-70', 'truncate']">
                  {{ pane.label }} · {{ sizeLabel(index) }}{{ pane.hint ? ` · ${pane.hint}` : '' }}
                </bc-container>
                <bc-lorem-ipsum :repeats="pane.paragraphs" font-size="sm" :items-margin="['mb-2']" />
              </bc-splitter-pane>
            </bc-splitter>
            <bc-container :class="['text-sm', 'mt-2', 'opacity-70']">
              <code>v-model:sizes</code>: [{{ (sizes || []).map(size => size.toFixed(1)).join(', ') }}]
            </bc-container>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-container :class="['text-center', 'small-caps', 'font-semibold', 'lowercase', 'opacity-50', 'pb-1', 'px-1']">Nested splitters</bc-container>
        <bc-grid>
          <bc-grid-col :span="12" :class="['p-2']">
            <bc-splitter height="380px" :class="['border-1', 'border-solid', 'border-round-md', 'splitter-demo']">
              <bc-splitter-pane label="Files" :size="30" :min="15" collapsible :class="['p-3']">
                <bc-container :class="['text-xs', 'uppercase', 'font-semibold', 'mb-2', 'opacity-70']">Files</bc-container>
                <bc-lorem-ipsum :repeats="3" font-size="sm" :items-margin="['mb-2']" />
              </bc-splitter-pane>
              <bc-splitter-pane label="Editor and output" :min="30">
                <bc-splitter horizontal>
                  <bc-splitter-pane label="Editor" :size="65" :min="20" :class="['p-3']">
                    <bc-container :class="['text-xs', 'uppercase', 'font-semibold', 'mb-2', 'opacity-70']">Editor</bc-container>
                    <bc-lorem-ipsum :repeats="3" font-size="sm" :items-margin="['mb-2']" />
                  </bc-splitter-pane>
                  <bc-splitter-pane label="Output" collapsible :class="['p-3']">
                    <bc-container :class="['text-xs', 'uppercase', 'font-semibold', 'mb-2', 'opacity-70']">Output</bc-container>
                    <bc-lorem-ipsum :repeats="2" font-size="sm" :items-margin="['mb-2']" />
                  </bc-splitter-pane>
                </bc-splitter>
              </bc-splitter-pane>
            </bc-splitter>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-container :class="['text-center', 'small-caps', 'font-semibold', 'lowercase', 'opacity-50', 'pb-1', 'px-1']">File explorer</bc-container>
        <bc-grid>
          <bc-grid-col :span="12" :class="['p-2']">
            <bc-splitter height="380px" :color="config.color[0]" :class="['border-1', 'border-solid', 'border-round-md', 'splitter-demo']">
              <bc-splitter-pane label="Folders" :size="32" :min="20" :max="60" collapsible :class="['p-2']">
                <bc-treeview
                  aria-label="Folders"
                  v-model:active="explorerActive"
                  v-model:opened="explorerOpened"
                  :items="config.explorer"
                  :open-on-click="false"
                  :color="config.color[0]"
                  size="sm" />
              </bc-splitter-pane>
              <bc-splitter-pane label="Files" :min="30">
                <bc-container :class="['px-3', 'py-2', 'text-sm', 'font-semibold', 'truncate', 'explorer-path']">
                  {{ folderPath.join(' / ') }}
                  <span :class="['font-normal', 'opacity-60', 'ml-1']">· {{ activeFiles.length }} {{ activeFiles.length === 1 ? 'file' : 'files' }}</span>
                </bc-container>
                <bc-list v-if="activeFiles.length" :class="['px-1']">
                  <bc-list-item v-for="file in activeFiles" :key="file.name">
                    <bc-list-item-icon>
                      <bc-icon :name="fileIcon(file.name)" :class="['opacity-80']" />
                    </bc-list-item-icon>
                    <bc-list-item-content>
                      <bc-list-item-content-title font-weight="normal">{{ file.name }}</bc-list-item-content-title>
                      <bc-list-item-content-sub-title>{{ `${file.size} · ${file.modified}` }}</bc-list-item-content-sub-title>
                    </bc-list-item-content>
                  </bc-list-item>
                </bc-list>
                <bc-container v-else :class="['p-3', 'text-sm', 'opacity-60']">This folder is empty.</bc-container>
              </bc-splitter-pane>
            </bc-splitter>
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
  name: 'PageBcSplitter',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      sizes: null,
      // the file explorer demo: the active folder (treeview value) and the open folders
      explorerActive: null,
      explorerOpened: []
    }
  },
  computed: {
    // the folders from the root to the active one
    folderTrail () {
      const find = (folders, trail) => {
        let found = null
        folders.some(folder => {
          const path = [...trail, folder]
          found = folder.value === this.explorerActive ? path : find(folder.children || [], path)
          return found
        })
        return found
      }
      return this.config ? find(this.config.explorer, []) || [] : []
    },
    folderPath () {
      return this.folderTrail.map(folder => folder.label)
    },
    activeFiles () {
      const folder = this.folderTrail[this.folderTrail.length - 1]
      return folder ? folder.files : []
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    fileIcon (name) {
      const icons = {
        css: 'language-css3',
        html: 'language-html5',
        jpg: 'file-image-outline',
        js: 'language-javascript',
        json: 'code-json',
        md: 'language-markdown-outline',
        png: 'file-image-outline',
        svg: 'svg',
        vue: 'vuejs'
      }
      return icons[name.split('.').pop()] || 'file-outline'
    },
    sizeLabel (index) {
      const size = this.sizes ? this.sizes[index] : null
      return size == null ? '' : `${size.toFixed(1)}%`
    },
    isCollapsed (index) {
      return Boolean(this.sizes && this.sizes[index] < 0.01)
    },
    togglePane (index) {
      const splitter = this.$refs.splitter
      if (this.isCollapsed(index)) {
        splitter.expand(index)
      } else {
        splitter.collapse(index)
      }
    },
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        this.explorerActive = data.config.explorerActive
        this.explorerOpened = data.config.explorerOpened.slice()
      })
    }
  }
}
</script>
<style>
.splitter-demo
{
  border-color: rgba(0, 0, 0, .12);
}

.bc-app-theme-dark .splitter-demo
{
  border-color: rgba(255, 255, 255, .12);
}

.splitter-demo .explorer-path
{
  border-bottom: 1px solid rgba(0, 0, 0, .12);
}

.bc-app-theme-dark .splitter-demo .explorer-path
{
  border-bottom-color: rgba(255, 255, 255, .12);
}
</style>
