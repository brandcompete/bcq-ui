<template>
  <bc-container :class="['p-4']">
    <!-- the item labels are rendered through the label slot -->
    <bc-meter-group label="Storage" hint="1 TB" :class="['mb-6']">
      <template v-slot:label="slotProps">
        <bc-icon :name="slotProps.data.icon" :style="{ color: slotProps.data.color[0] }" :class="['m-1', 'align-middle']" />
        <span :class="['align-middle', 'mr-2']">{{ slotProps.data.label }} ({{ slotProps.data.value }})</span>
      </template>
      <bc-meter-group-item v-for="item in storage" :key="item.label" :value="item.value" :color="item.color" :label="item.label" :icon="item.icon" />
    </bc-meter-group>
    <bc-meter-group label="Framework share" hint="of 1,200 survey answers" height="10px" clickable labels-uppercase>
      <template v-slot:label="slotProps">
        <span :class="['inline-block', 'm-1']" :style="{ color: slotProps.data.color[0] }">{{ slotProps.data.label }}: {{ slotProps.data.value }}</span>
      </template>
      <bc-meter-group-item v-for="item in frameworks" :key="item.label" :value="item.value" :color="item.color" :label="item.label" @item-click="onItemClick" />
    </bc-meter-group>
    <p :class="['mt-2', 'opacity-70']">Clicked: {{ clicked || '-' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      clicked: null,
      storage: [
        { label: 'Apps', value: '25%', color: ['#34d399', '#fbbf24'], icon: 'apps' },
        { label: 'Messages', value: '15%', color: ['#fbbf24', '#60a5fa'], icon: 'message' },
        { label: 'Media', value: '20%', color: ['#60a5fa', '#c084fc'], icon: 'multimedia' },
        { label: 'System', value: '20%', color: ['#c084fc'], icon: 'cog' }
      ],
      frameworks: [
        { label: 'Vue', value: '45%', color: ['#42d392'] },
        { label: 'React', value: '35%', color: ['#58c4dc'] },
        { label: 'Angular', value: '20%', color: ['#e8255a'] }
      ]
    }
  },
  methods: {
    onItemClick (item) {
      this.clicked = item.label ? `${item.label} (${item.value})` : JSON.stringify(item)
    }
  }
}
</script>
