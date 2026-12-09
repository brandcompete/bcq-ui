<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-btn v-for="variant in variants" :key="variant" :variant="variant">{{ variant }}</bc-btn>
    </bc-container>
    <bc-container :class="['flex', 'flex-wrap', 'gap-2', 'mb-4']">
      <bc-btn v-for="color in colors" :key="color" :color="color" variant="soft">{{ color }}</bc-btn>
    </bc-container>
    <bc-container :class="['flex', 'flex-wrap', 'gap-2']">
      <bc-btn icon-left="content-save" :loading="saving" @click="save">Save</bc-btn>
      <bc-btn icon-right="arrow-right" variant="outline" size="md">Next</bc-btn>
      <bc-btn icon="heart" color="danger" variant="ghost" title="Like" />
      <bc-btn disabled>Disabled</bc-btn>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      saving: false,
      variants: ['solid', 'soft', 'outline', 'ghost'],
      colors: ['primary', 'secondary', 'success', 'info', 'discovery', 'caution', 'danger']
    }
  },
  methods: {
    save () {
      this.saving = true
      setTimeout(() => {
        this.saving = false
      }, 1500)
    }
  }
}
</script>
