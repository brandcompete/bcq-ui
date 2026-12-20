<template>
  <bc-container :class="['p-4']">
    <!-- the window's progress, fixed at the top -->
    <bc-scroll-progress label="Page read" color="success" />
    <!-- a scroll box's progress, in the flow above it -->
    <bc-scroll-progress :fixed="false" scroll-target="#example-box" :height="4" track @progress="percent = $event" />
    <p :class="['text-sm', 'my-2']">{{ percent }}% read</p>
    <div id="example-box" tabindex="0" :style="{ height: '240px', overflow: 'auto' }" :class="['p-3', 'border-round-md', 'shadow-sm']">
      <bc-lorem-ipsum :repeats="6" />
    </div>
    <!-- a long page, so the window scrolls too -->
    <bc-lorem-ipsum :repeats="12" :class="['mt-4']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      percent: 0
    }
  }
}
</script>
