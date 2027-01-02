<template>
  <bc-container :class="[baseCss]">
    <bc-async-form :form-data="formData">
      <bc-grid>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
          <bc-text-field :error="!projectName" v-model:value="formData.name" labels-uppercase label="Project Name" :icon-left="$icons.vuejs" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
          <bc-dropdown :visible-items="config.pm.length" :items="mapToDropdownArray(config.pm)" v-model:value="formData.pm" labels-uppercase label="Package Manager" :icon="$icons.package" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
          <bc-dropdown :visible-items="config.theme.length" :items="mapToDropdownArray(config.theme)" v-model:value="formData.theme" labels-uppercase label="Theme" :icon="$icons.theme" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
          <bc-dropdown :visible-items="config.language.length" :items="mapToDropdownArray(config.language)" v-model:value="formData.language" labels-uppercase label="Language" :icon="$icons[formData.language[0]]" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
          <bc-dropdown :visible-items="config.api.length" :items="config.api" v-model:value="formData.api" labels-uppercase label="API Style" :icon="$icons.apiStyle" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
          <bc-dropdown multiple :visible-items="config.layout.length" :items="config.layout" v-model:value="formData.layout" labels-uppercase label="Layout" :icon="$icons.layout" />
        </bc-grid-col>
        <!-- the options that are on by default first (a fixed order: a box must not move when it is clicked) -->
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
          <!-- vue-router is always part of Nuxt -->
          <bc-checkbox :checked="formData.nuxt || formData.router" :disabled="formData.nuxt" :label="formData.nuxt ? 'Vue Router (included in Nuxt)' : 'Add Vue Router'" @update:checked="checked => { formData.router = checked }" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
          <bc-checkbox v-model:checked="formData.axios" :label="formData.nuxt || formData.api[0] === 'composition' ? 'Add Axios HTTP client' : 'Add Axios and Vue Axios HTTP client'" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
          <bc-checkbox v-model:checked="formData.pinia" label="Add Pinia" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
          <bc-checkbox v-model:checked="formData.autoImport" label="Import only the components you use (smaller bundle)" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
          <bc-checkbox v-model:checked="formData.install" label="Install dependencies automatically" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
          <bc-checkbox v-model:checked="formData.git" label="Initialize a git repository" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
          <bc-checkbox v-model:checked="formData.nuxt" label="Use Nuxt (server-side rendering)" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['p-1']">
          <bc-checkbox v-model:checked="formData.force" label="Force create project in a non-empty folder" />
        </bc-grid-col>
      </bc-grid>
      <bc-divider :class="['mb-2']" />
      <bc-container :class="['p-1']">
        <bc-text-field :error="!projectName" :value="cmd" labels-uppercase :hint="!projectName ? 'Missing Project Name' : null" :inert="!projectName" :icon-left="$icons.console" :icon-right="$icons.copy" @icon-right-click="copyCommand" @icon-left-click="copyCommand" icon-cursor="pointer" :class="[`${baseCss}-command-line`]" />
      </bc-container>
    </bc-async-form>
  </bc-container>
</template>
<script>
import methods from '../../mixins/methods.js'
import computed from '../../mixins/computed.js'
import props from '../../mixins/props.js'

export default {
  name: 'ProjectConfigurator',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      baseCss: 'project-configurator',
      formData: {
        pm: [
          'npm'
        ],
        name: 'becquerel-app',
        theme: [
          'dark'
        ],
        language: [
          'javascript'
        ],
        api: [
          'options'
        ],
        // the <bc-layout> areas (--layout); none: no layout
        layout: [
          'header',
          'left'
        ],
        nuxt: false,
        router: true,
        axios: true,
        pinia: true,
        autoImport: true,
        install: true,
        force: false,
        git: true
      }
    }
  },
  computed: {
    // the cleaned name used in the command; "." (the current folder) stays as it is
    projectName () {
      return this.formData.name.trim() === '.' ? '.' : this.toProjectName()
    },
    cmd () {
      const formData = this.formData
      const options = [
        `--theme ${formData.theme}`,
        `--layout ${formData.layout.length ? this.config.layout.map(area => area.value).filter(area => formData.layout.includes(area)).join(',') : 'none'}`,
        formData.language[0] === 'typescript' ? '--ts' : '--js',
        `--api ${formData.api[0]}`,
        // without a flag for each question the command would ask it
        ...(formData.nuxt ? ['--nuxt'] : ['--no-nuxt', formData.router ? '--router' : '--no-router']),
        formData.axios ? '--axios' : '--no-axios',
        formData.pinia ? '--pinia' : '--no-pinia',
        formData.autoImport ? '--auto-import' : '--no-auto-import',
        formData.install ? '--install' : '--no-install',
        formData.git ? '--git' : '--no-git',
        ...(formData.force ? ['--force'] : [])
      ].join(' ')
      const project = this.projectName || 'becquerel-app'
      return formData.pm[0] === 'npm' ? `npm create becquerel@latest ${project} -- ${options}` : `${formData.pm[0]} create becquerel ${project} ${options}`
    }
  },
  props: {
    config: {
      type: Object,
      default () {
        return {
          name: '',
          pm: [
            'bun',
            'npm',
            'pnpm',
            'yarn'
          ],
          theme: [
            'dark',
            'light'
          ],
          language: [
            'javascript',
            'typescript'
          ],
          api: [
            { value: 'options', label: 'Options API' },
            { value: 'composition', label: 'Composition API' }
          ],
          layout: [
            { value: 'header', label: 'Header' },
            { value: 'left', label: 'Left sidebar' },
            { value: 'right', label: 'Right sidebar' },
            { value: 'footer', label: 'Footer' }
          ]
        }
      }
    }
  },
  methods: {
    toProjectName () {
      return this.formData.name
        .trim()
        .normalize('NFKD').replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z\d._~-]+/g, '-')
        .replace(/-{2,}/g, '-')
        .replace(/^[-._~]+|[-._~]+$/g, '')
    },
    copyCommand () {
      this.copyToClipboard(this.cmd).then(() => {
        this.$emitter.emit('bc-snackbar:message', {
          message: this.getLang.copiedToClipboard,
          autoCloseDelay: 5000,
          color: 'success',
          variant: 'solid'
        })
      })
    }
  }
}
</script>
<style>
.project-configurator .bc-text-field.project-configurator-command-line input
{
  font-family: var(--font-family-monospace);
}
</style>
