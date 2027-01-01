<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :items="mapToDropdownArray(getUiColors)" :visible-items="getUiColors.length" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.size" v-model:value="config.size" label="size" :items="mapToDropdownArray(getSizes)" />
            </bc-grid-col>
            <bc-grid-col :xl="4" :lg="4" :md="4" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.paragraph" v-model:value="config.headings" label="headings" :items="mapToDropdownArray(config.headingsOptions)" :visible-items="config.headingsOptions.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.label" label="label" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.smooth" label="smooth" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-container :class="['p-3']">
          <bc-grid :gutter="2">
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="4" :xs="12">
              <bc-scrollspy
                v-model:active="active"
                scroll-target="#scrollspy-demo-article"
                :color="config.color[0]"
                :headings="config.headings[0]"
                :label="config.label ? config.labelText : null"
                :size="config.size[0]"
                :smooth="config.smooth" />
            </bc-grid-col>
            <bc-grid-col :xl="9" :lg="9" :md="8" :sm="8" :xs="12">
              <div id="scrollspy-demo-article" tabindex="0" role="region" :aria-label="config.articleTitle" :class="['scrollspy-demo-box', 'overflow-auto', 'p-3', 'border-round-md']">
                <template v-for="section in config.sections" :key="section.title">
                  <h2 :class="['text-xl', 'mt-0', 'mb-2']">{{ section.title }}</h2>
                  <p :class="['mt-0', 'mb-4']">{{ section.text }}</p>
                  <template v-for="part in section.parts" :key="part.title">
                    <h3 :class="['text-base', 'mt-0', 'mb-2']">{{ part.title }}</h3>
                    <p :class="['mt-0', 'mb-4']">{{ part.text }}</p>
                  </template>
                </template>
              </div>
            </bc-grid-col>
          </bc-grid>
          <p :class="['text-center', 'mt-3', 'mb-0']"><code-chunk>v-model:active: {{ JSON.stringify(active) }}</code-chunk></p>
        </bc-container>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]" :title="config.itemsTitle">
        <bc-container :class="['p-3']">
          <bc-grid :gutter="2">
            <bc-grid-col :xl="3" :lg="3" :md="4" :sm="4" :xs="12">
              <bc-scrollspy :items="config.items" scroll-target="#scrollspy-demo-settings" color="success" :labels="{ navigation: config.itemsTitle }">
                <template v-slot:item="{ item }">
                  <bc-icon :name="item.icon" :class="['mr-1']" />{{ item.label }}
                </template>
              </bc-scrollspy>
            </bc-grid-col>
            <bc-grid-col :xl="9" :lg="9" :md="8" :sm="8" :xs="12">
              <div id="scrollspy-demo-settings" tabindex="0" role="region" :aria-label="config.itemsTitle" :class="['scrollspy-demo-box', 'overflow-auto', 'p-3', 'border-round-md']">
                <section v-for="item in config.items" :id="item.id" :key="item.id" :aria-label="item.label" :class="['scrollspy-demo-section', 'p-3', 'mb-3', 'border-round-md']">
                  <strong>{{ item.label }}</strong>
                  <p :class="['mb-0']">{{ item.text }}</p>
                </section>
              </div>
            </bc-grid-col>
          </bc-grid>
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
  name: 'PageBcScrollspy',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null,
      active: null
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
    }
  }
}
</script>
<style>
.scrollspy-demo-box
{
  height: 320px;
  border: 1px solid rgba(127, 127, 127, 0.25);
}

.scrollspy-demo-section
{
  min-height: 150px;
  background: rgba(127, 127, 127, 0.08);
}
</style>
