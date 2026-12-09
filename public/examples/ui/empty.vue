<template>
  <bc-container :class="['p-4']">
    <bc-card elevation="none" :border-width="1" :class="['mb-4']">
      <bc-card-title>Tasks ({{ tasks.length }})</bc-card-title>
      <bc-divider />
      <bc-card-text>
        <bc-container v-for="(task, index) in tasks" :key="task" :class="['flex', 'align-items-center', 'justify-content-between', 'py-1']">
          <span>{{ task }}</span>
          <bc-btn icon="check" size="sm" variant="ghost" color="success" title="Done" @click="tasks.splice(index, 1)" />
        </bc-container>
        <!-- shown once the list is empty; the default slot holds an action -->
        <bc-empty v-if="!tasks.length" icon="check-all" title="All done" sub-title="No open tasks left" :class="['py-6']">
          <bc-btn size="sm" variant="soft" icon-left="refresh" :class="['mt-4']" @click="reset">Restore tasks</bc-btn>
        </bc-empty>
      </bc-card-text>
    </bc-card>
    <bc-empty icon="inbox-outline" title="Your inbox is empty" :divider="false" :opacity="80" icon-size="3xl" title-font-size="lg" />
  </bc-container>
</template>
<script>
const TASKS = ['Review pull request #214', 'Book flights to Berlin', 'Send the invoice to Acme Corp']

export default {
  name: 'PageExample',
  data () {
    return {
      tasks: TASKS.slice()
    }
  },
  methods: {
    reset () {
      this.tasks = TASKS.slice()
    }
  }
}
</script>
