<template>
  <bc-container :class="['p-4']">
    <bc-text-field v-model:value="query" label="Search" clearable />
    <bc-highlight
      tag="p"
      :text="text"
      :query="query"
      :min-length="2"
      ignore-accents
      split-words
      @matches="matches => count = matches.length" />
    <p :class="['text-sm']">{{ count }} matches</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      query: 'cafe paris',
      count: 0,
      text: 'We met at a small café in Paris, then took the train to Zürich and had coffee at another Café near the lake.'
    }
  }
}
</script>
