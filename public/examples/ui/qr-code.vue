<template>
  <bc-container :class="['p-4']">
    <bc-text-field v-model:value="text" label="Text or URL" block />
    <bc-container :class="['mt-3', 'flex', 'gap-4', 'align-items-center', 'flex-wrap']">
      <bc-qr-code ref="code" :value="text" shape="rounded" color="info" size="200px" @encoded="details = $event" />
      <bc-qr-code :value="text" shape="dots" size="200px">
        <template v-slot:logo>
          <bc-icon name="vuejs" :size="2" />
        </template>
      </bc-qr-code>
    </bc-container>
    <p v-if="details" :class="['mt-2']">Version {{ details.version }}, level {{ details.level }}, {{ details.modules }} modules wide</p>
    <bc-btn variant="soft" :class="['mt-2']" @click="$refs.code.download('my-code', 'png')">Download as PNG</bc-btn>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      text: 'https://vuejs.org',
      details: null
    }
  }
}
</script>
