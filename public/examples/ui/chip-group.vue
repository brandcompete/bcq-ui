<template>
  <bc-container :class="['p-4']">
    <bc-chip-group
      v-model:selected="selected"
      v-model:items="topics"
      aria-label="Topics"
      color="info"
      :max-visible="5"
      dismissible />
    <p :class="['text-sm', 'mt-3']">Filtering by: {{ selected.join(', ') || 'nothing' }}</p>
    <bc-chip-group v-model:selected="size" :items="['S', 'M', 'L', 'XL']" aria-label="Size" selection-mode="single" color="discovery" mandatory />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      selected: ['vue'],
      size: ['M'],
      topics: [
        { value: 'vue', label: 'Vue', icon: 'vuejs' },
        { value: 'css', label: 'CSS', icon: 'language-css3' },
        { value: 'a11y', label: 'Accessibility', icon: 'human' },
        'Testing',
        'Performance',
        'Design',
        'Node.js'
      ]
    }
  }
}
</script>
