<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <toolbar :margin="[]" :divider="false">
          <bc-grid>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :visible-items="mapToDropdownArray(getUiColors).length" :items="mapToDropdownArray(getUiColors)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.variant" v-model:value="config.variant" label="variant" :visible-items="mapToDropdownArray(getUiColorVariants).length" :items="mapToDropdownArray(getUiColorVariants)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="6" :sm="6" :xs="12" :class="['p-1']">
              <bc-dropdown :icon="$icons.badge" v-model:value="config.roundness" label="roundness" :items="mapToDropdownArray(config.roundnessOptions)" :visible-items="config.roundnessOptions.length" />
            </bc-grid-col>
            <bc-grid-col :span="12" :class="['p-1', 'align-content-center', 'text-center']">
              <bc-checkbox :block="false" v-model:checked="config.booleanProps[prop]" :label="prop" v-for="(checked, prop) in config.booleanProps" :key="prop" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <!-- the docs pages and a few actions: the demo doubles as the site's search -->
        <bc-container :class="['px-2', 'py-4', 'text-center']">
          <bc-btn block roundness="sm" variant="soft" :icon-left="$icons.search" @click="visible = true">
            {{ config.labels.open }}
<!--            <bc-kbd v-for="(key, index) in shortcutKeys" :key="index" :value="key" size="xs" variant="soft" :padding="['px-1']" :class="['inline-flex', 'ml-1', 'command-palette-demo-kbd']" />-->
          </bc-btn>
          <bc-command-palette
            ref="palette"
            v-model:visible="visible"
            v-model:query="query"
            v-bind="config.booleanProps"
            :items="siteItems"
            :color="config.color[0]"
            :variant="config.variant[0]"
            :size="config.size[0]"
            :roundness="config.roundness[0]"
            @select="onSelect"
            @update:visible="onUpdateVisible" />
        </bc-container>
        <bc-container :class="['text-center', 'mb-2']">
          <bc-divider :class="['my-2']" />
          <code-chunk>v-model:visible: {{ visible }}</code-chunk>
          <code-chunk>v-model:query: {{ JSON.stringify(query) }}</code-chunk>
          <code-chunk>last @select: {{ lastSelect }}</code-chunk>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12">
      <flat-card :margin="['mb-4']">
        <bc-grid>
          <!-- editor commands: shortcuts and descriptions as data, no global shortcut -->
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2', 'text-center']">
            <bc-btn block roundness="sm" variant="soft" :color="config.color[0]" @click="editorVisible = true">{{ config.examples.editor.open }}</bc-btn>
            <bc-command-palette
              v-model:visible="editorVisible"
              :items="config.examples.editor.items"
              :shortcut="null"
              :placeholder="config.examples.editor.placeholder"
              :color="config.color[0]"
              width="480px"
              @select="lastCommand = $event.label" />
            <bc-container :class="['mt-2']">
              <code-chunk>{{ config.examples.editor.last }}: {{ lastCommand || '-' }}</code-chunk>
            </bc-container>
            <bc-container :class="['mt-2', 'opacity-50']" v-text="config.examples.editor.caption" />
          </bc-grid-col>
          <!-- colors: the item slot draws a swatch, the empty slot echoes the query -->
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2', 'text-center']">
            <bc-btn block roundness="sm" variant="soft" :color="pickedColor" @click="colorsVisible = true">{{ config.examples.colors.open }}</bc-btn>
            <bc-command-palette
              v-model:visible="colorsVisible"
              :items="colorItems"
              :shortcut="null"
              :hints="false"
              fuzzy-search
              :max-results="6"
              :placeholder="config.examples.colors.placeholder"
              :color="pickedColor"
              width="400px"
              @select="pickedColor = $event.value">
              <template v-slot:item="{ item, segments }">
                <span :class="[`bg-${item.value}-solid`, 'border-round-full', 'mr-2', 'command-palette-demo-swatch']" />
                <span :class="['flex-auto']">
                  <template v-for="(segment, index) in segments" :key="index">
                    <b v-if="segment.match">{{ segment.text }}</b>
                    <template v-else>{{ segment.text }}</template>
                  </template>
                </span>
              </template>
              <template v-slot:empty="{ query }">
                {{ config.examples.colors.empty }}: “{{ query }}”
              </template>
            </bc-command-palette>
            <bc-container :class="['mt-2']">
              <code-chunk>color: {{ pickedColor }}</code-chunk>
            </bc-container>
            <bc-container :class="['mt-2', 'opacity-50']" v-text="config.examples.colors.caption" />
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
  name: 'PageBcCommandPalette',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      visible: false,
      query: '',
      lastSelect: null,
      shortcutKeys: [],
      editorVisible: false,
      lastCommand: null,
      colorsVisible: false,
      pickedColor: 'primary'
    }
  },
  computed: {
    // every docs page (route metadata only, never the lazy component), grouped by category, plus a few actions
    siteItems () {
      const labels = this.config.labels
      const pages = this.getRoutes.filter(route => route.render && route.meta && route.meta.pageTitle).map(route => ({
        label: this.removeForVue(route.meta.pageTitle),
        value: route.path,
        icon: route.icon,
        group: this.getLang[route.category] || labels.pages,
        keywords: route.meta.keywords || []
      }))
      const actions = [{
        label: labels.toggleTheme,
        value: 'theme',
        icon: this.$icons.theme,
        group: labels.actions,
        keywords: ['dark', 'light', 'mode']
      }, {
        label: labels.copyUrl,
        value: 'copy-url',
        icon: this.$icons.copy,
        group: labels.actions,
        description: labels.copyUrlDescription
      }, {
        label: labels.scrollTop,
        value: 'scroll-top',
        icon: 'arrow-up',
        group: labels.actions
      }]
      return [...actions, ...pages]
    },
    colorItems () {
      return this.getUiColors.map(color => ({
        label: color,
        value: color
      }))
    }
  },
  mounted () {
    this.init()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        // the palette's public method, for the keys on the button (⌘ K on macOS, Ctrl K elsewhere)
        this.$nextTick(() => {
          this.shortcutKeys = this.$refs.palette ? this.$refs.palette.shortcutKeys() : []
        })
      })
    },
    onSelect (item) {
      this.lastSelect = item.value
      this.log('@select', 'bc-command-palette', item)
      switch (item.value) {
        case 'theme':
          this.$emitter.emit('theme:toggle')
          break
        case 'copy-url':
          this.copyToClipboard(window.location.href)
          break
        case 'scroll-top':
          window.scrollTo({ top: 0, behavior: 'smooth' })
          break
        default:
          this.$router.push(item.value)
      }
    },
    onUpdateVisible ($event) {
      this.log('@update:visible', 'bc-command-palette', $event)
    }
  }
}
</script>
<style>
.command-palette-demo-kbd
{
  aspect-ratio: auto !important;
  min-width: 1.75em;
}

.command-palette-demo-swatch
{
  display: inline-block;
  width: 1.25em;
  height: 1.25em;
}
</style>
