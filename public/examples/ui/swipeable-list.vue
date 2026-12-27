<template>
  <bc-container :class="['p-4']">
    <!-- drag an item to the side (touch, mouse or two fingers on a trackpad), or reach its actions with Tab -->
    <bc-swipeable-list
      divider
      full-swipe
      elevation="sm"
      :swipe-right="{ name: 'done', label: 'Done', icon: 'check', color: 'success' }"
      :swipe-left="[
        { name: 'delete', label: 'Delete', icon: 'delete-outline', color: 'danger' },
        { name: 'later', label: 'Later', icon: 'clock-outline', color: 'info', variant: 'soft' }
      ]"
      @swipe-left="log = `Swiped left: ${$event.value.title}`"
      @swipe-right="log = `Swiped right: ${$event.value.title}`"
      @action="onAction">
      <bc-swipeable-list-item v-for="task in tasks" :key="task.id" :value="task" :disabled="task.locked">
        <bc-list-item-icon>
          <bc-icon :name="task.icon" />
        </bc-list-item-icon>
        <bc-list-item-content>
          <bc-list-item-content-title>{{ task.title }}</bc-list-item-content-title>
          <bc-list-item-content-sub-title>{{ task.note }}</bc-list-item-content-sub-title>
        </bc-list-item-content>
      </bc-swipeable-list-item>
    </bc-swipeable-list>
    <p :class="['mt-3', 'text-sm', 'opacity-70']">{{ log }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      log: 'Nothing swiped yet',
      tasks: [
        { id: 1, title: 'Send the offer', note: 'Today', icon: 'email-outline' },
        { id: 2, title: 'Call the printer', note: 'Tomorrow', icon: 'phone-outline' },
        { id: 3, title: 'Sign the contract', note: 'Disabled', icon: 'lock-outline', locked: true },
        { id: 4, title: 'Book the room', note: 'Friday', icon: 'calendar' }
      ]
    }
  },
  methods: {
    onAction ({ value, action }) {
      this.log = `${action.label}: ${value.title}`
      if (action.name === 'later') {
        value.note = 'Next week'
      } else {
        this.tasks = this.tasks.filter(task => task.id !== value.id)
      }
    }
  }
}
</script>
