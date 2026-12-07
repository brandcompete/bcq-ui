<bc-popover
  ref="popover"
  v-model:visible="visible"
  :anchor="HTMLElement | ref | '#css-selector'"
  :close-delay="Number"
  :close-on-click-outside="Boolean"
  :close-on-escape="Boolean"
  :disabled="Boolean"
  :elevation="String"
  :flip="Boolean"
  :match-anchor-width="Boolean"
  :max-height="String"
  :max-width="String"
  :offset="Number"
  :open-delay="Number"
  :placement="'bottom-start' | 'top' | 'right-end' | ..."
  :roundness="String"
  :teleport-to="'.bc-app' | false"
  :trigger="'click' | 'hover' | 'focus' | 'manual'"
  :width="String"
  :z-index="Number"
  :class="['p-2']">
  <template v-slot:activator="{ attrs }">
    <bc-btn v-bind="attrs">Open</bc-btn>
  </template>
  <template v-slot="{ close }">
    Any content
    <bc-btn @click="close">Close</bc-btn>
  </template>
</bc-popover>

<!-- from a method: this.$refs.popover.open() / close() / toggle() -->

<!-- trigger="manual": a toggle button outside the popover needs @pointerdown.stop -->
<bc-btn @pointerdown.stop @click="visible = !visible">Toggle</bc-btn>
<bc-popover v-model:visible="visible" anchor="#cart-btn" trigger="manual">
  Any content
</bc-popover>
