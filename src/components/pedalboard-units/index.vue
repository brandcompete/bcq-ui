<template>
  <!-- the pedalboard page's split demo: a list of units (pedals, and splits holding their paths a and b as lists again),
       rendered as bc-stomp-boxes and bc-pedalboard-splits at any depth; a fragment, so the units are the items of the
       board or of a split's path -->
  <template v-for="unit in units" :key="unit.name">
    <bc-pedalboard-split
      v-if="unit.split"
      v-model:mode="unit.mode"
      v-model:mix="unit.mix"
      :name="unit.label"
      :disabled="disabled">
      <template v-for="path in ['a', 'b']" :key="path" #[path]>
        <pedalboard-units :units="unit[path]" :disabled="disabled" />
      </template>
    </bc-pedalboard-split>
    <bc-stomp-box
      v-else
      v-model:on="unit.on"
      v-model:controls="unit.controls"
      v-model:tempo="unit.tempo"
      v-model:expression="unit.expression"
      :tap-tempo="unit.tapTempo"
      :type="unit.type"
      :note="unit.note"
      :cents="unit.cents"
      :name="unit.name"
      :model="unit.model"
      :color="unit.color"
      :image="unit.image"
      :text-color="unit.textColor"
      :disabled="disabled" />
  </template>
</template>
<script>
export default {
  name: 'PedalboardUnits',
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    // the app's own objects: the pedals' and splits' v-models write into them
    units: {
      type: Array,
      default () {
        return []
      }
    }
  }
}
</script>
