<template>
  <bc-grid v-if="config">
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <toolbar :margin="[]" :divider="false">
          <bc-grid :gutter="1">
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-dropdown :icon="$icons.color" v-model:value="config.color" label="color" :items="mapToDropdownArray(config.colors)" :visible-items="config.colors.length" />
            </bc-grid-col>
            <bc-grid-col :xl="6" :lg="6" :md="6" :sm="6" :xs="12">
              <bc-slider v-model:value="config.fretCount" :label="makeSliderLabel('fret-count', 'fretCount')" :min="3" :max="7" :step="1" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.showTuning" label="tuning" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.horizontal" label="horizontal" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.leftHanded" label="left-handed" :block="false" />
            </bc-grid-col>
            <bc-grid-col :xl="3" :lg="3" :md="3" :sm="6" :xs="12" :class="['text-left']">
              <bc-checkbox v-model:checked="config.playable" label="playable" :block="false" />
            </bc-grid-col>
          </bc-grid>
        </toolbar>
        <bc-grid :class="['p-2']">
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
            <bc-text-field v-model:value="config.name" label="name" block />
            <bc-text-field v-model:value="config.frets" label="frets" block :class="['mt-2']" />
            <bc-text-field v-model:value="config.fingers" label="fingers" block :class="['mt-2']" />
            <bc-container :class="['mt-3', 'flex', 'flex-wrap', 'gap-2']">
              <bc-btn v-for="format in ['png', 'jpeg', 'svg']" :key="format" variant="soft" size="sm" :icon-left="$icons.download" @click="$refs.chord.download(null, format)">download(null, '{{ format }}')</bc-btn>
              <bc-btn variant="soft" size="sm" :icon-left="$icons.play" @click="$refs.chord.play({ direction: 'up' })">play({ direction: 'up' })</bc-btn>
              <bc-btn variant="soft" size="sm" :icon-left="$icons.play" @click="$refs.chord.play({ gap: 250 })">play({ gap: 250 })</bc-btn>
            </bc-container>
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2', 'flex', 'justify-content-center', 'align-items-center']">
            <bc-chord-diagram
              ref="chord"
              :name="config.name"
              :frets="config.frets"
              :fingers="config.fingers"
              :color="config.color[0]"
              :fret-count="config.fretCount"
              :tuning="config.showTuning ? config.tuning : ''"
              :horizontal="config.horizontal"
              :left-handed="config.leftHanded"
              :playable="config.playable"
              size="260px" />
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.chordDiagramOpen }}</bc-heading>
        <bc-grid :class="['py-3', 'px-1']">
          <bc-grid-col v-for="chord in config.chords" :key="chord.name" :xl="2" :lg="2" :md="3" :sm="4" :xs="6" :class="['mb-3', 'px-1', 'text-center']">
            <bc-chord-diagram v-bind="chord" playable size="140px" />
          </bc-grid-col>
        </bc-grid>
      </flat-card>
    </bc-grid-col>
    <bc-grid-col :span="12" :class="['mb-4']">
      <flat-card :margin="[]">
        <bc-heading :margin="['mx-2', 'mt-2']">{{ getLang.chordDiagramMore }}</bc-heading>
        <bc-grid :class="['py-3', 'px-1']">
          <bc-grid-col v-for="example in config.examples" :key="example.caption" :xl="4" :lg="4" :md="6" :sm="6" :xs="12" :class="['mb-3', 'px-2', 'text-center']">
            <bc-chord-diagram v-bind="example.props" />
            <p :class="['text-sm', 'mt-2', 'opacity-70']">{{ example.caption }}</p>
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
  name: 'PageBcChordDiagram',
  mixins: [
    props,
    methods,
    computed
  ],
  data () {
    return {
      config: null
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
