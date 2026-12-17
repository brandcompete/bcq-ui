<template>
  <bc-container :class="['p-4']">
    <!-- the guitar goes into the first pedal (on the left), the last one goes to the amp; drag a pedal to move it, or
         onto the red zone to take it off the board -->
    <bc-pedalboard
      v-model:empty-slots="emptySlots"
      v-model:gaps="gaps"
      size="sm"
      reorderable
      removable
      @reorder="pedals = $event.order.map(index => pedals[index])"
      @insert="onInsert"
      @remove="onRemove">
      <bc-stomp-box
        v-for="pedal in pedals"
        :key="pedal.name"
        v-model:on="pedal.on"
        v-model:controls="pedal.controls"
        v-model:expression="pedal.expression"
        :type="pedal.type"
        :name="pedal.name"
        :model="pedal.model"
        :color="pedal.color"
        :battle-worn="battleWorn"
        @expression-change="last = `${$event.pedal.name}: ${$event.value}`"
        @control-change="last = `${$event.pedal.name}: ${$event.name} ${$event.value}`" />
      <!-- an empty slot: its insert() puts a pedal there (the board emits insert with the data) -->
      <template #empty="{ insert }">
        <span :class="['text-sm', 'opacity-70']">empty slot</span>
        <bc-btn size="sm" variant="outline" :disabled="!spares.length" @click="insert(spares[0])">
          {{ spares.length ? `add ${spares[0].name}` : 'no spare pedal' }}
        </bc-btn>
      </template>
    </bc-pedalboard>
    <bc-container :class="['mt-4', 'text-sm', 'text-center']">
      <bc-checkbox v-model:checked="battleWorn" label="battle-worn" :block="false" />
      <p :class="['opacity-70', 'mt-2']">
        {{ pedals.map(pedal => `${pedal.name}: ${pedal.on ? 'on' : 'off'}`).join(', ') }} · {{ emptySlots }} empty slot(s)
      </p>
      <p :class="['opacity-70']">{{ last }}</p>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      battleWorn: false,
      last: 'Turn a knob, stomp a footswitch or add the reverb',
      // four empty slots: two before the first pedal (gaps, by slot number) and the other two after the last one
      emptySlots: 4,
      gaps: [1, 2],
      pedals: [{
        name: 'Wah',
        model: 'BQ-W1',
        type: 'expression',
        color: '#2b2b2b',
        on: true,
        expression: 40,
        controls: []
      }, {
        name: 'Overdrive',
        model: 'BQ-OD3',
        color: '#f6c700',
        on: true,
        controls: [
          { name: 'level', label: 'Level', value: 6 },
          { name: 'tone', label: 'Tone', value: 5 },
          { name: 'drive', label: 'Drive', value: 7 }
        ]
      }, {
        name: 'Chorus',
        model: 'BQ-CH2',
        color: '#4ea6dc',
        on: false,
        controls: [
          { name: 'level', label: 'Level', value: 5 },
          { name: 'rate', label: 'Rate', value: 3 },
          { name: 'depth', label: 'Depth', value: 6 }
        ]
      }, {
        name: 'Delay',
        model: 'BQ-DL8',
        color: 'success',
        on: true,
        controls: [
          { name: 'level', label: 'Level', value: 5 },
          { name: 'time', label: 'Time', value: 4 },
          { name: 'repeat', label: 'Repeat', value: 6 }
        ]
      }],
      // pedals that can go into an empty slot; removed pedals come back here
      spares: [{
        name: 'Reverb',
        model: 'BQ-RV6',
        color: '#1f7a8c',
        on: true,
        controls: [
          { name: 'mix', label: 'Mix', value: 4 },
          { name: 'tone', label: 'Tone', value: 6 },
          { name: 'decay', label: 'Decay', value: 5 }
        ]
      }]
    }
  },
  methods: {
    // the board says where the pedal goes: it moves from the spares onto the board
    onInsert ($event) {
      this.spares = this.spares.filter(pedal => pedal !== $event.data)
      this.pedals.splice($event.index, 0, $event.data)
      this.last = `${$event.data.name} added`
    },
    onRemove ($event) {
      const [pedal] = this.pedals.splice($event.index, 1)
      this.spares.push(pedal)
      this.last = `${pedal.name} removed`
    }
  }
}
</script>
