<template>
  <bc-container :class="['p-4']">
    <bc-grid :gutter="2">
      <bc-grid-col :md="4" :xs="12">
        <!-- lists the h2 and h3 of the box; without scroll-target it follows the window -->
        <bc-scrollspy v-model:active="active" scroll-target="#example-article" label="On this page" />
        <bc-btn :class="['mt-3']" @click="active = 'water'">Go to Water</bc-btn>
      </bc-grid-col>
      <bc-grid-col :md="8" :xs="12">
        <div id="example-article" tabindex="0" :style="{ height: '320px', overflow: 'auto' }" :class="['p-3', 'border-round-md', 'shadow-sm']">
          <template v-for="section in sections" :key="section.id">
            <component :is="section.tag" :id="section.id">{{ section.title }}</component>
            <bc-lorem-ipsum :repeats="2" />
          </template>
        </div>
      </bc-grid-col>
    </bc-grid>
    <p :class="['text-sm', 'mt-3']">Reading: {{ active || 'the beginning' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      active: null,
      sections: [
        { id: 'beans', tag: 'h2', title: 'Beans' },
        { id: 'light-roasts', tag: 'h3', title: 'Light roasts' },
        { id: 'dark-roasts', tag: 'h3', title: 'Dark roasts' },
        { id: 'water', tag: 'h2', title: 'Water' },
        { id: 'brewing', tag: 'h2', title: 'Brewing' }
      ]
    }
  }
}
</script>
