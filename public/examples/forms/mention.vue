<template>
  <bc-container :class="['p-4']">
    <bc-mention :trigger="['@', '#']" :items="{ '@': users, '#': topics }" @select="picked = $event.text">
      <bc-text-field v-model:value="comment" label="Comment" hint="Type @ for a teammate, # for a topic" multiline :rows="4" />
    </bc-mention>
    <p :class="['mt-2', 'opacity-70']">Last mention: {{ picked }}</p>
    <bc-mention :items="users" :class="['mt-4']">
      <bc-text-field v-model:value="title" label="Task" placeholder="e.g. Review the logo with @anna" />
    </bc-mention>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      comment: '',
      title: '',
      picked: null,
      users: [
        { value: 'anna', label: 'Anna Berg', subTitle: 'Design', icon: 'account-circle-outline' },
        { value: 'ben', label: 'Ben Novak', subTitle: 'Backend', icon: 'account-circle-outline' },
        { value: 'chloe', label: 'Chloé Martin', subTitle: 'Product', icon: 'account-circle-outline' },
        { value: 'david', label: 'David Ivanov', subTitle: 'Frontend', icon: 'account-circle-outline' },
        { value: 'elena', label: 'Elena Petrova', subTitle: 'QA', icon: 'account-circle-outline' }
      ],
      topics: ['design', 'frontend', 'backend', 'release', 'bug']
    }
  }
}
</script>
