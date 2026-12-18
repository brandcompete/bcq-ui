<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12">
      <!-- a neutral card: the default card backgrounds are primary's own colors, its swatches vanished on them -->
      <flat-card :class="['theme-builder']">
        <toolbar :margin="[]" :divider="false" :title="false">
          <bc-grid>
            <bc-grid-col :span="6" :class="['p-1']">
              <!-- the app's <bc-tooltip> (flips when there is no room above), on hover and keyboard focus, gone once the list opens -->
              <div @mouseenter="showTooltip($event, 'contrast')" @mouseleave="hideTooltip" @focusin="showTooltip($event, 'contrast')" @focusout="hideTooltip" @pointerdown="hideTooltip">
                <bc-dropdown label="contrast" v-model:value="contrast" :items="contrastItems" :visible-items="contrastItems.length" />
              </div>
            </bc-grid-col>
            <!-- the user's own variables.css: its colors become the base colors, and the download keeps the rest of it -->
            <bc-grid-col :span="6" :class="['p-1']">
              <bc-text-field-label :text="'\u00a0'" aria-hidden="true" />
              <!-- the same tooltip behaviour as the contrast dropdown -->
              <div @mouseenter="showTooltip($event, 'open')" @mouseleave="hideTooltip" @focusin="showTooltip($event, 'open')" @focusout="hideTooltip" @pointerdown="hideTooltip">
                <bc-btn variant="soft" icon-left="folder-open" roundness="sm" size="md" block @click="openFile()">Open your variables.css</bc-btn>
              </div>
              <input ref="file" type="file" accept=".css,text/css" :class="['hidden']" @change="onFileChosen" />
            </bc-grid-col>
            <bc-grid-col v-if="source !== null" :span="12" :class="['px-1', 'text-sm']">Editing <b>{{ fileName }}</b>: its colors are the base colors below, and the download keeps the rest of it.</bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid :class="['p-2']">
          <!-- the base colors: the built-in ones always, custom ones by name (removable) -->
          <bc-grid-col :xl="5" :lg="5" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <h3 :class="['text-base', 'font-semibold', 'mt-0', 'mb-2']">Colors</h3>
            <bc-container v-for="row in builtIn" :key="row.name" :class="['flex', 'align-items-center', 'gap-2', 'mb-2']">
              <span :class="['theme-builder-name', 'px-1']">{{ row.name }}</span>
              <bc-color-picker v-model:value="row.value" :label="null" :labels="{ open: row.dark ? `${row.name} light theme color` : `${row.name} base color` }" />
              <!-- colors with their own dark theme color (primary, secondary): a second picker after a moon -->
              <template v-if="row.dark">
                <bc-icon :name="$icons.dark" :title="`${row.name} in the dark theme`" :class="['opacity-70']" />
                <bc-color-picker v-model:value="row.dark" :label="null" :labels="{ open: `${row.name} dark theme color` }" />
              </template>
            </bc-container>
            <!-- custom colors: the name is editable, and they can be removed -->
            <bc-container v-for="(row, index) in custom" :key="row.id" :class="['flex', 'align-items-center', 'gap-2', 'mb-2']">
              <bc-text-field :ref="field => nameField(field)" v-model:value="row.name" :error="!isValidName(row.name)" :class="['theme-builder-name']" />
              <bc-color-picker v-model:value="row.value" :label="null" :labels="{ open: `${row.name} base color` }" />
              <button type="button" :aria-label="`Remove ${row.name}`" :title="`Remove ${row.name}`" :class="['theme-builder-remove', 'cursor-pointer', 'p-1']" @click="custom.splice(index, 1)">
                <bc-icon name="close" />
              </button>
            </bc-container>
            <p v-if="custom.some(row => !isValidName(row.name))" :class="['text-sm', 'opacity-70', 'mt-0']">Names: lowercase letters, digits and dashes.</p>
            <bc-btn variant="soft" icon-left="plus" roundness="sm" :class="['theme-builder-add']" @click="addCustom()">Add a color</bc-btn>
          </bc-grid-col>
          <!-- real components with the theme set on this element only (custom classes go into a <style>) -->
          <bc-grid-col :xl="7" :lg="7" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <h3 :class="['text-base', 'font-semibold', 'mt-0', 'mb-2']">Preview</h3>
            <div ref="preview" :class="['theme-builder-preview']">
              <!-- a grid row per color: the name, then the buttons and the chip sharing the rest of the width -->
              <div v-for="name in names" :key="name" :class="['theme-builder-preview-row', 'align-items-center', 'gap-2', 'mb-3']">
                <code :class="['text-sm', 'truncate']">{{ name }}</code>
                <bc-btn v-for="variant in variants" :key="variant" :color="name" :variant="variant" size="sm" block>{{ variant }}</bc-btn>
                <bc-chip :color="name" variant="soft" :dismissible="false" font-size="xs" block>chip</bc-chip>
              </div>
            </div>
          </bc-grid-col>
          <!-- both themes as plain swatches (inline styles), whatever the site's theme -->
          <bc-grid-col :span="12" :class="['p-2']">
            <h3 :class="['text-base', 'font-semibold', 'mt-0', 'mb-2']">Contrast (text on background, target {{ target }}:1)</h3>
            <div :class="['overflow-auto']">
              <table :class="['theme-builder-report', 'w-full', 'text-sm']">
                <thead>
                  <tr>
                    <th scope="col" />
                    <th v-for="column in reportColumns" :key="column.key" scope="col" :class="['font-normal', 'opacity-70', 'px-1']">{{ column.label }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="name in names" :key="name">
                    <th scope="row" :class="['text-left', 'font-normal', 'pr-2']"><code>{{ name }}</code></th>
                    <td v-for="column in reportColumns" :key="column.key" :class="['p-1']">
                      <div :class="['theme-builder-swatch', 'text-center', 'border-round-sm', 'py-1', 'px-2']" :style="swatchStyle(name, column)">
                        <span :class="['font-semibold']">Aa</span> {{ ratioText(name, column) }}
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </bc-grid-col>
          <bc-grid-col :span="12" :class="['p-2']">
            <!-- the two downloads side by side, each with what it is for -->
            <bc-grid :class="['mb-1']">
              <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['pr-1']">
                <bc-btn icon-left="download" block @click="downloadVariables">variables.css</bc-btn>
                <p :class="['text-sm', 'mt-1', 'mb-3']">For developers: your whole <code>variables.css</code> with the generated colors in it (and the classes of the custom colors at the end). Replace your copy with it; nothing else changes.</p>
              </bc-grid-col>
              <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12" :class="['pl-1']">
                <bc-btn variant="soft" icon-left="code-json" block @click="downloadTokens">tokens.json</bc-btn>
                <p :class="['text-sm', 'mt-1', 'mb-3']">For designers: the same colors as design tokens (the W3C Design Tokens format), e.g. imported into Figma with the Tokens Studio plugin, so designs and the app use the same values. Each color has <code>solid</code>, <code>soft</code>, <code>outline</code> and <code>ghost</code>, each <code>light</code> and <code>dark</code>, each a <code>background</code>, a <code>text</code> and (outline) an <code>outline</code>.</p>
              </bc-grid-col>
            </bc-grid>
            <!-- applied at runtime (app.use) or written into the CSS: the code of both -->
            <bc-tabs v-model:default-tab="codeTab" :uppercase="false" size="sm">
              <bc-tabs-panel label="app.use" :class="['pt-2']">
                <p :class="['text-sm', 'mt-0', 'mb-2']">Applies the theme while the app runs: put this in <code>main.js</code>, your <code>variables.css</code> stays as it is. Lists only the colors you changed and your custom ones; good for colors that change per customer or come from an API.</p>
                <syntax-highlight :data="useCode" language="javascript" title="main.js" :margin="[]" size="xs" highlight-plain-text />
              </bc-tabs-panel>
              <bc-tabs-panel label="CSS" :class="['pt-2']">
                <p :class="['text-sm', 'mt-0', 'mb-2']">The same theme as CSS, without JavaScript: add this block at the end of your copy of <code>variables.css</code>, where it overrides the original values (custom colors bring their classes along). The <b>variables.css</b> button above downloads the whole file with these values already in it.</p>
                <syntax-highlight :data="css" language="css" title="themeToCss(theme)" :margin="[]" size="xs" highlight-plain-text />
              </bc-tabs-panel>
            </bc-tabs>
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <code-files :code-files="config.codeFiles" />
  </bc-grid>
</template>
<script>
import { applyTheme, contrastRatio, createTheme, themeToCss, THEME_COLORS } from '../../bcq-ui/utils/theme.js'
import { colorToHex, hslToColor, parseColor } from '../../bcq-ui/components/color-picker/colors.js'
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

const VARIANTS = ['solid', 'soft', 'outline', 'ghost']
const NAME_PATTERN = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/
// new colors: any hue, saturated and of middle lightness (no greys, no pastels, no near-black)
const RANDOM_SATURATION = [60, 90]
const RANDOM_LIGHTNESS = [40, 60]

// a color as hex, to compare colors whatever format the picker writes
const toHex = value => {
  const parsed = parseColor(String(value || ''))
  return parsed ? colorToHex(parsed.color, false) : null
}
// an object key as JavaScript writes it: quoted only when it isn't a plain name (deep-sea)
const jsKey = name => /^[a-z_$][\w$]*$/i.test(name) ? name : `'${name}'`
const DEFAULT_CONTRAST = 4.5
// the colors whose dark theme color differs by design (variables.css): a light and a dark picker
const DARK_PICKER_COLORS = ['primary', 'secondary']
// the toolbar's tooltips (shown by the app's <bc-tooltip>)
const TOOLTIP_WIDTH = '280px'
const TOOLTIPS = {
  contrast: 'The minimum contrast every generated text color must reach on its background. 4.5:1 (WCAG AA) suits most apps, 7:1 (WCAG AAA) is stricter, 3:1 is only enough for large or bold text.',
  open: 'Start from your own variables.css: its colors become the base colors below, and the variables.css download keeps the rest of your file (other variables, rules and comments).'
}
// the comment before the custom colors the download appends: an opened file loses that part, it is written again
const CUSTOM_MARKER = '/* custom colors (createTheme()) */'
// a color's base value in a file: its light solid background (suffix '-dark': the dark one)
const solidIn = (text, name, suffix = '') => {
  const match = text.match(new RegExp(`--bg-${name}-solid${suffix}\\s*:\\s*([^;]+);`))
  return match ? match[1].trim() : null
}

const between = ([min, max]) => min + Math.random() * (max - min)
const randomColor = () => colorToHex(hslToColor({ h: Math.random() * 360, s: between(RANDOM_SATURATION), l: between(RANDOM_LIGHTNESS) }), false)

export default {
  name: 'PageBcThemeBuilder',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      contrast: ['4.5'],
      codeTab: 0,
      variants: VARIANTS,
      builtIn: [],
      custom: [],
      customCount: 0,
      // an opened variables.css (null: the site's)
      source: null,
      fileName: 'variables.css'
    }
  },
  watch: {
    theme () {
      this.applyPreview()
    }
  },
  computed: {
    contrastItems () {
      return [
        { value: '4.5', label: '4.5:1 (WCAG AA)' },
        { value: '7', label: '7:1 (WCAG AAA)' },
        { value: '3', label: '3:1 (large text only)' }
      ]
    },
    target () {
      return parseFloat(this.contrast[0])
    },
    // the colors createTheme() gets
    colors () {
      const colors = {}
      this.builtIn.forEach(row => {
        colors[row.name] = row.dark ? { light: row.value, dark: row.dark } : row.value
      })
      this.custom.filter(row => this.isValidName(row.name) && !THEME_COLORS.includes(row.name)).forEach(row => {
        colors[row.name] = row.value
      })
      return colors
    },
    names () {
      return Object.keys(this.colors)
    },
    theme () {
      return createTheme(this.colors, { contrast: this.target })
    },
    css () {
      return themeToCss(this.theme)
    },
    // the app.use() code: the built-in colors changed from the site's and the custom ones, contrast when not the default
    useCode () {
      const colors = this.builtIn.filter(row => this.isChanged(row))
        .concat(this.custom.filter(row => this.isValidName(row.name) && !THEME_COLORS.includes(row.name)))
      const hex = value => `'${toHex(value) || value}'`
      const lines = colors.map(row => row.dark
        ? `    ${jsKey(row.name)}: { light: ${hex(row.value)}, dark: ${hex(row.dark)} }`
        : `    ${jsKey(row.name)}: ${hex(row.value)}`)
      // the colors at four spaces, the closing brace at two, inside app.use({ ... })
      const theme = lines.length ? `{\n${lines.join(',\n')}\n  }` : '{}'
      const options = this.target === DEFAULT_CONTRAST
        ? `theme: ${theme}`
        : `theme: createTheme(${theme}, { contrast: ${this.target} })`
      const imports = this.target === DEFAULT_CONTRAST
        ? "import BcqUi from '@martin.ivanov.brandcompete/bcq-ui'"
        : "import BcqUi, { createTheme } from '@martin.ivanov.brandcompete/bcq-ui'"
      return `${imports}\n\napp.use(BcqUi, {\n  ${options}\n})\n`
    },
    reportColumns () {
      const columns = []
      VARIANTS.forEach(variant => {
        columns.push({ key: `${variant}-light`, variant, suffix: '', label: `${variant}` })
        columns.push({ key: `${variant}-dark`, variant, suffix: '-dark', label: `${variant} dark` })
      })
      return columns
    }
  },
  mounted () {
    this.init()
  },
  beforeUnmount () {
    this.removePreview()
    this.hideTooltip()
  },
  methods: {
    init () {
      this.getPageMeta().then(data => {
        this.config = data.config
        // the current base colors, as the page's variables.css has them; no custom colors (users add them when they need them)
        const styles = getComputedStyle(document.documentElement)
        this.builtIn = THEME_COLORS.map(name => this.makeRow(
          name,
          styles.getPropertyValue(`--bg-${name}-solid`).trim(),
          styles.getPropertyValue(`--bg-${name}-solid-dark`).trim()
        ))
        this.$nextTick(() => this.applyPreview())
      })
    },
    // the name field has no visible label (the row is its context), so its input gets a name of its own
    nameField (field) {
      const input = field && field.$el && field.$el.querySelector('input')
      if (input) {
        input.setAttribute('aria-label', 'Color name')
      }
    },
    // a built-in color; primary and secondary keep their dark theme color too, with a picker each (the others: dark
    // null, derived from the light one); original/originalDark: the file's values, to tell what changed
    makeRow (name, light, dark) {
      const ownDark = DARK_PICKER_COLORS.includes(name) ? dark || light : null
      return { name, original: light, value: light, originalDark: ownDark, dark: ownDark }
    },
    isChanged (row) {
      return toHex(row.value) !== toHex(row.original) || toHex(row.dark) !== toHex(row.originalDark)
    },
    // name: a key of TOOLTIPS
    showTooltip ($event, name) {
      this.$emitter.emit('bc-tooltip:show', {
        target: $event.currentTarget,
        content: TOOLTIPS[name],
        placement: 'top',
        width: TOOLTIP_WIDTH
      })
    },
    hideTooltip () {
      this.$emitter.emit('bc-tooltip:hide')
    },
    isValidName (name) {
      return NAME_PATTERN.test(name || '')
    },
    addCustom (row) {
      this.customCount++
      this.custom.push({ id: this.customCount, name: row && row.name ? row.name : `color-${this.customCount}`, value: row && row.value ? row.value : randomColor() })
    },
    applyPreview () {
      this.removePreview()
      if (this.$refs.preview) {
        this.removeTheme = applyTheme(this.theme, this.$refs.preview)
      }
    },
    removePreview () {
      if (this.removeTheme) {
        this.removeTheme()
        this.removeTheme = null
      }
    },
    value (name, kind, column) {
      return this.theme[`--${kind}-${name}-${column.variant}${column.suffix}`]
    },
    swatchStyle (name, column) {
      const outline = this.value(name, 'outline', column)
      return {
        background: this.value(name, 'bg', column),
        color: this.value(name, 'text', column),
        boxShadow: outline ? `inset 0 0 0 1px ${outline}` : null
      }
    },
    ratioText (name, column) {
      const ratio = contrastRatio(this.value(name, 'text', column), this.value(name, 'bg', column))
      return ratio ? ratio.toFixed(1) : ''
    },
    download (fileName, text, type) {
      const url = URL.createObjectURL(new Blob([text], { type }))
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      link.click()
      URL.revokeObjectURL(url)
    },
    openFile () {
      this.$refs.file.value = ''
      this.$refs.file.click()
    },
    onFileChosen ($event) {
      const file = $event.target.files[0]
      if (file) {
        file.text().then(text => this.loadFile(text, file.name))
      }
    },
    // the file's base colors replace the current ones; custom colors come from the part an earlier download appended
    loadFile (text, fileName) {
      const marker = text.indexOf(CUSTOM_MARKER)
      const own = marker < 0 ? text : text.slice(0, marker).replace(/\s+$/, '\n')
      const appended = marker < 0 ? '' : text.slice(marker)
      this.builtIn = this.builtIn.map(row => {
        const value = solidIn(own, row.name)
        return value ? this.makeRow(row.name, value, solidIn(own, row.name, '-dark')) : row
      })
      this.custom = []
      const names = [...new Set([...appended.matchAll(/--bg-([a-z0-9-]+)-solid\s*:/g)].map(match => match[1]))]
      names.filter(name => !THEME_COLORS.includes(name)).forEach(name => this.addCustom({ name, value: solidIn(appended, name) }))
      this.source = own
      this.fileName = fileName
    },
    // the opened file (else the site's variables.css) with the generated values in place, the custom colors' variables
    // and classes after it
    downloadVariables () {
      const source = this.source !== null ? Promise.resolve(this.source) : fetch('/code/variables.css').then(response => response.text())
      source.then(source => {
        const theme = this.theme
        const replaced = new Set()
        let text = source.replace(/^(\s*)(--[\w-]+):\s*[^;]+;/mg, (line, space, name) => {
          if (theme[name]) {
            replaced.add(name)
            return `${space}${name}: ${theme[name]};`
          }
          return line
        })
        const rest = Object.keys(theme).filter(name => !replaced.has(name))
        if (rest.length) {
          const custom = {}
          rest.forEach(name => {
            custom[name] = theme[name]
          })
          text += `\n${CUSTOM_MARKER}\n${themeToCss(custom)}`
        }
        this.download(this.fileName, text, 'text/css')
      })
    },
    // design tokens in the W3C Design Tokens format (Tokens Studio, Style Dictionary): every value a
    // { $type: 'color', $value: '#rrggbb' }, grouped as color.primary.solid.light.background
    downloadTokens () {
      const token = value => ({ $type: 'color', $value: toHex(value) })
      const tokens = { color: {} }
      this.names.forEach(name => {
        tokens.color[name] = {}
        VARIANTS.forEach(variant => {
          tokens.color[name][variant] = {}
          const themes = [['light', ''], ['dark', '-dark']]
          themes.forEach(([theme, suffix]) => {
            const column = { variant, suffix }
            tokens.color[name][variant][theme] = {
              background: token(this.value(name, 'bg', column)),
              text: token(this.value(name, 'text', column)),
              ...(variant === 'outline' ? { outline: token(this.value(name, 'outline', column)) } : {})
            }
          })
        })
      })
      this.download('tokens.json', JSON.stringify(tokens, null, 2), 'application/json')
    }
  }
}
</script>
<style>
/* neutral greys, away from the default primary's rgb(24, 24, 24) and rgb(238, 238, 238) */
.bc-card.theme-builder
{
  background: rgb(255, 255, 255);
}

.bc-app-theme-dark .bc-card.theme-builder
{
  background: rgb(46, 46, 48);
}

/* a ring around each swatch, so a color as light or dark as the card still shows */
.theme-builder .bc-color-picker-preview
{
  box-shadow: inset 0 0 0 1px rgba(128, 128, 128, .6);
}

.theme-builder-name
{
  width: 9rem;
  flex-shrink: 0;
}

/* as wide as a custom color's name field, the gap and its color picker, which it adds */
.theme-builder-add
{
  width: calc(9rem + .5rem + 2rem);
}

.theme-builder-remove
{
  background: none;
  border: 0;
  border-radius: 50%;
  color: var(--text-danger-ghost);
  line-height: 1;
}

.bc-app-theme-dark .theme-builder-remove
{
  color: var(--text-danger-ghost-dark);
}

.theme-builder-remove:focus-visible
{
  box-shadow: 0 0 0 2px currentColor;
}

/* the name column, then four buttons and the chip in equal columns */
.theme-builder-preview-row
{
  display: grid;
  grid-template-columns: 6rem repeat(5, minmax(0, 1fr));
}

.theme-builder-report
{
  border-collapse: collapse;
}

/* the color names take what they need, the swatch columns share the rest */
.theme-builder-report th[scope="row"]
{
  width: 1%;
  white-space: nowrap;
}

.theme-builder-swatch
{
  min-width: 4.5rem;
  white-space: nowrap;
}
</style>
