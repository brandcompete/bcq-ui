<template>
  <bc-container :class="['p-4']">
    <!-- strings as items; the arrow keys move the choice -->
    <bc-segmented-control v-model:value="range" label="Range" :items="['Day', 'Week', 'Month', 'Year']" @change="onChange" />
    <p :class="['mt-2', 'mb-4', 'text-sm', 'opacity-70']">{{ status }}</p>
    <!-- icons and labels, full width -->
    <bc-segmented-control v-model:value="layout" label="Layout" :items="layouts" color="secondary" block :class="['mb-4']" />
    <!-- icons only: each is named by its hint -->
    <bc-segmented-control v-model:value="align" label="Alignment" :items="alignments" variant="outline" selected-variant="solid" />
    <p :class="['mt-4']">Range: {{ range }}, layout: {{ layout }}, alignment: {{ align }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      range: 'Week',
      layout: 'list',
      align: 'left',
      status: 'Choose a range',
      layouts: [
        { value: 'map', label: 'Map', icon: 'map-outline' },
        { value: 'list', label: 'List', icon: 'format-list-bulleted' },
        { value: 'grid', label: 'Grid', icon: 'view-grid-outline' }
      ],
      alignments: [
        { value: 'left', icon: 'format-align-left', hint: 'Align left' },
        { value: 'center', icon: 'format-align-center', hint: 'Align center' },
        { value: 'right', icon: 'format-align-right', hint: 'Align right' }
      ]
    }
  },
  methods: {
    onChange (value) {
      this.status = `Range changed to ${value}`
    }
  }
}
</script>
