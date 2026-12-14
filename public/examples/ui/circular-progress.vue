<template>
  <bc-container :class="['p-4', 'text-center']">
    <bc-circular-progress :value="progress" size="xl" progress-color="discovery" show-value label="Upload" :class="['m-2']" />
    <bc-circular-progress :value="step" :comparator="5" size="xl" progress-color="success" label="Steps" :class="['m-2']">
      <template v-slot="{ value }">
        <strong>{{ value }}/5</strong>
      </template>
    </bc-circular-progress>
    <bc-circular-progress indeterminate size="xl" label="Loading" :class="['m-2']" />
    <bc-container :class="['mt-3']">
      <bc-btn :disabled="saving" @click="save">
        <bc-circular-progress v-if="saving" indeterminate diameter="1em" :thickness="14" progress-color="current" :labels="{ progress: 'Saving' }" :class="['mr-1']" />
        {{ saving ? 'Saving' : 'Save' }}
      </bc-btn>
      <bc-btn :class="['ml-2']" @click="step = (step + 1) % 6">Next step</bc-btn>
    </bc-container>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      progress: 0,
      step: 2,
      saving: false,
      timer: null
    }
  },
  mounted () {
    // a fake upload, starting over when done
    this.timer = setInterval(() => {
      this.progress = this.progress >= 100 ? 0 : Math.min(100, this.progress + 7)
    }, 400)
  },
  beforeUnmount () {
    clearInterval(this.timer)
  },
  methods: {
    save () {
      this.saving = true
      setTimeout(() => {
        this.saving = false
      }, 2000)
    }
  }
}
</script>
