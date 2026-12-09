<template>
  <bc-container :class="['p-4']">
    <!-- the parent is indeterminate while only some of the children are checked -->
    <bc-checkbox :checked="allChecked" :indeterminate="someChecked" label="All notifications" label-font-weight="semibold" @update:checked="toggleAll" />
    <bc-container :class="['pl-6', 'mb-4']">
      <bc-checkbox v-for="option in options" :key="option.name" v-model:checked="option.checked" :label="option.label" />
    </bc-container>
    <bc-checkbox v-model:checked="terms" label="I accept the terms of service" size="md" :class="['mb-2']" />
    <bc-checkbox :checked="true" label="Security alerts (always on)" disabled />
    <p :class="['mt-4', 'opacity-70']">Subscribed to: {{ subscribed.join(', ') || 'nothing' }}; terms {{ terms ? 'accepted' : 'not accepted' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      terms: false,
      options: [
        { name: 'comments', label: 'Comments on my posts', checked: true },
        { name: 'mentions', label: 'Mentions', checked: false },
        { name: 'newsletter', label: 'Weekly newsletter', checked: false }
      ]
    }
  },
  computed: {
    subscribed () {
      return this.options.filter(option => option.checked).map(option => option.label)
    },
    allChecked () {
      return this.subscribed.length === this.options.length
    },
    someChecked () {
      return this.subscribed.length > 0 && !this.allChecked
    }
  },
  methods: {
    toggleAll (checked) {
      this.options.forEach(option => {
        option.checked = checked
      })
    }
  }
}
</script>
