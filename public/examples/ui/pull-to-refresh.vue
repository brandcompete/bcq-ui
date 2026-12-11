<template>
  <bc-container :class="['p-4']">
    <bc-btn :class="['mb-2']" @click="$refs.list.trigger()">Refresh</bc-btn>
    <!-- the app's scroll container: overscroll-behavior stops pulls from scrolling the page -->
    <div :style="{ height: '360px', overflowY: 'auto', overscrollBehaviorY: 'contain', border: '1px solid rgba(127, 127, 127, .3)', borderRadius: '8px' }">
      <bc-pull-to-refresh ref="list" mouse-pull @refresh="refresh">
        <p v-for="item in items" :key="item" :class="['p-3', 'm-0']">{{ item }}</p>
      </bc-pull-to-refresh>
    </div>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      count: 8,
      items: Array.from({ length: 8 }, (value, index) => `Item ${8 - index}`)
    }
  },
  methods: {
    // done() ends the refresh, e.g. once the data has loaded
    refresh (done) {
      setTimeout(() => {
        this.count++
        this.items.unshift(`Item ${this.count}`)
        done()
      }, 1000)
    }
  }
}
</script>
