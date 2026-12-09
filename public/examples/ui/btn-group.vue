<template>
  <bc-container :class="['p-4']">
    <bc-btn-group v-model:selection="view" exclusive :buttons="views" :class="['mb-2']" />
    <p :class="['mb-4', 'text-sm', 'opacity-70']">View: {{ view.join(', ') }}</p>
    <bc-btn-group v-model:selection="formats" :buttons="textFormats" width="240px" color="secondary" variant="soft" :class="['mb-2']" />
    <p :class="['mb-4', 'text-sm', 'opacity-70']">Formats: {{ formats.length ? formats.join(', ') : 'none' }}</p>
    <bc-btn-group v-model:selection="period" exclusive :buttons="periods" color="info" variant="outline" roundness="md" elevation="none" uppercase :class="['mb-4']" />
    <bc-btn-group :buttons="views" disabled />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      view: ['list'],
      formats: ['bold'],
      period: ['week'],
      views: [
        { name: 'list', label: 'List', icon: 'format-list-bulleted' },
        { name: 'grid', label: 'Grid', icon: 'view-grid-outline' },
        { name: 'map', label: 'Map', icon: 'map-outline', disabled: true }
      ],
      textFormats: [
        { name: 'bold', icon: 'format-bold', hint: 'Bold' },
        { name: 'italic', icon: 'format-italic', hint: 'Italic' },
        { name: 'underline', icon: 'format-underline', hint: 'Underline' }
      ],
      periods: [
        { name: 'day', label: 'Day' },
        { name: 'week', label: 'Week' },
        { name: 'month', label: 'Month' },
        { name: 'year', label: 'Year' }
      ]
    }
  }
}
</script>
