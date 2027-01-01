<template>
  <bc-container :class="['p-4']">
    <bc-guitar-tuner v-model:preset="preset" v-model:reference="reference" color="info" @play="onPlay" @stop="sounding = ''" />
    <p :class="['mt-3', 'text-center']">{{ preset }}, A4 = {{ reference }} Hz {{ sounding }}</p>
    <!-- some built-in presets by name and one of your own, without the other controls -->
    <bc-guitar-tuner preset="nick-drake" :presets="presets" :controls="['preset']" :class="['mt-4']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      preset: 'drop-d',
      reference: 440,
      sounding: '',
      presets: [
        'standard',
        'dadgad',
        { value: 'nick-drake', label: 'CGCFCE', tuning: 'C2 G2 C3 F3 C4 E4' }
      ]
    }
  },
  methods: {
    onPlay ({ notes }) {
      this.sounding = `(${notes.map(({ note }) => note).join(' ')})`
    }
  }
}
</script>
