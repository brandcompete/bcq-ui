<template>
  <!-- an object of lists keyed by trigger: @ suggests people, # topics -->
  <bc-mention :trigger="['@', '#']" :items="{ '@': users, '#': topics }" @select="onSelect">
    <bc-text-field v-model:value="comment" label="Comment" multiline />
  </bc-mention>
</template>
<script>
export default {
  data () {
    return {
      comment: '',
      // value: inserted after the trigger (@anna), label: shown and searched, subTitle: faded on the right
      users: [
        { value: 'anna', label: 'Anna Berg', subTitle: 'Design', icon: 'account-circle-outline' },
        { value: 'ben', label: 'Ben Novak', subTitle: 'Backend', avatar: '/images/ben.jpg' },
        { value: 'jonas', label: 'Jonas Weber', disabled: true }
      ],
      // plain strings: shown and inserted as they are
      topics: ['design', 'frontend', 'release']
    }
  },
  methods: {
    // { item, trigger, query, text }: text is what was inserted, e.g. '@anna'
    onSelect ({ item, text }) {
      console.log(text, item)
    }
  }
}
</script>
