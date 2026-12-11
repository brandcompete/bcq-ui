<template>
  <bc-container :class="['p-4']">
    <bc-splitter ref="splitter" v-model:sizes="sizes" height="400px" :class="['border-1', 'border-solid', 'border-round-md']" @pane-collapse="onCollapse" @pane-expand="onExpand">
      <bc-splitter-pane label="Navigation" :size="25" :min="10" collapsible :class="['p-3']">
        <bc-lorem-ipsum :repeats="2" font-size="sm" :items-margin="['mb-2']" />
      </bc-splitter-pane>
      <bc-splitter-pane label="Content" :min="30">
        <bc-splitter horizontal>
          <bc-splitter-pane label="Editor" :size="60" :class="['p-3']">
            <bc-lorem-ipsum :repeats="3" font-size="sm" :items-margin="['mb-2']" />
          </bc-splitter-pane>
          <bc-splitter-pane label="Output" collapsible :class="['p-3']">
            <bc-lorem-ipsum :repeats="2" font-size="sm" :items-margin="['mb-2']" />
          </bc-splitter-pane>
        </bc-splitter>
      </bc-splitter-pane>
    </bc-splitter>
    <bc-container :class="['mt-3', 'text-sm']">
      sizes: {{ sizes.map(size => Math.round(size)).join('% / ') }}%
      <bc-btn size="sm" :class="['ml-2']" @click="$refs.splitter.resetSizes()">Reset</bc-btn>
    </bc-container>
    <bc-container :class="['mt-1', 'text-sm', 'opacity-70']">{{ message }}</bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      sizes: [],
      message: 'Drag the gutters, or focus one with Tab and use the arrow keys. Double-click a gutter next to a collapsible pane.'
    }
  },
  methods: {
    onCollapse ({ index }) {
      this.message = `Pane ${index} collapsed`
    },
    onExpand ({ index }) {
      this.message = `Pane ${index} expanded`
    }
  }
}
</script>
