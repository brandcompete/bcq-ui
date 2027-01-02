import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

// Example store, used by src/components/pinia-counter.vue. Its state is shared by every component that uses it.
export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  const double = computed(() => count.value * 2)

  function increment () {
    count.value++
  }

  function reset () {
    count.value = 0
  }

  return { count, double, increment, reset }
})
