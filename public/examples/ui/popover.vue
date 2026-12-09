<template>
  <bc-container :class="['p-4']">
    <bc-container :class="['flex', 'flex-wrap', 'align-items-center', 'gap-4']">
      <!-- a form: close() from the default slot closes it after saving -->
      <bc-popover v-model:visible="visible" placement="bottom-start" width="300px" :class="['p-2']">
        <template v-slot:activator="{ attrs }">
          <bc-btn v-bind="attrs" icon-left="pencil">{{ name }}</bc-btn>
        </template>
        <template v-slot="{ close }">
          <bc-text-field v-model:value="draft" label="Display name" :class="['mb-2']" />
          <bc-btn size="sm" :class="['mr-1']" @click="save(close)">Save</bc-btn>
          <bc-btn size="sm" variant="soft" @click="close">Cancel</bc-btn>
        </template>
      </bc-popover>
      <!-- hover: stays open while the pointer moves into the panel -->
      <bc-popover trigger="hover" placement="top" :open-delay="200" width="260px" :class="['p-2']">
        <template v-slot:activator>
          <bc-avatar icon="account" size="48px" tabindex="0" :class="['cursor-pointer']" />
        </template>
        <bc-container :class="['font-bold']">Marie Curie</bc-container>
        <bc-container :class="['mb-1', 'opacity-50']">Physicist and chemist</bc-container>
        <bc-container>The first person to win two Nobel Prizes.</bc-container>
      </bc-popover>
      <!-- manual: opened by another button, next to an anchor element -->
      <bc-chip id="shipping-chip" :dismissible="false">Shipping</bc-chip>
      <bc-btn size="sm" variant="outline" @pointerdown.stop @click="infoVisible = !infoVisible">Shipping details</bc-btn>
      <bc-popover v-model:visible="infoVisible" anchor="#shipping-chip" trigger="manual" placement="right" max-width="240px" :class="['p-2']">
        Free delivery within 2-3 business days for orders over $50.
      </bc-popover>
    </bc-container>
    <p :class="['mt-4', 'opacity-70']">Form popover open: {{ visible }}, saved name: {{ name }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      visible: false,
      infoVisible: false,
      name: 'Henri Becquerel',
      draft: 'Henri Becquerel'
    }
  },
  methods: {
    save (close) {
      this.name = this.draft || this.name
      close()
    }
  }
}
</script>
