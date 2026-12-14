<!-- without a bundler plugin: import and register the components and directives yourself -->
<template>
  <bc-btn v-tooltip="'Saves the form'" @click="save">Save</bc-btn>
</template>
<script>
import { BcBtn, vTooltip } from '@martin.ivanov.brandcompete/bcq-ui'

export default {
  name: 'SaveButton',
  components: {
    BcBtn
  },
  directives: {
    tooltip: vTooltip
  }
}
</script>
