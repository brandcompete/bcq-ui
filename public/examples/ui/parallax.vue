<template>
  <bc-container :class="['p-4']">
    <p>Scroll down.</p>
    <div :class="['parallax-example-spacer']" />
    <bc-parallax src="https://picsum.photos/id/1018/1600/1000" :speed="0.5" overlay="rgba(0, 0, 0, 0.35)" roundness="md" pointer>
      <h2 :class="['text-4xl', 'font-bold', 'text-white', 'm-0']">Mountains</h2>
    </bc-parallax>
    <div :class="['parallax-example-spacer']" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample'
}
</script>
<style>
.parallax-example-spacer
{
  height: 80vh;
}
</style>
