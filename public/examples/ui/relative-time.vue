<template>
  <bc-container :class="['p-4']">
    <p :class="['mb-2']">Opened <bc-relative-time :value="openedAt" /></p>
    <p :class="['mb-2']">Last deploy <bc-relative-time :value="deployedAt" /></p>
    <p :class="['mb-2']">Release <bc-relative-time value="2027-01-15" /></p>
    <p :class="['mb-2']">German, short: <bc-relative-time :value="deployedAt" locale="de-DE" format-style="short" /></p>
    <p :class="['mb-2']">Days only: <bc-relative-time :value="deployedAt" min-unit="day" /></p>
    <p>From code: {{ fromCode }}</p>
  </bc-container>
</template>
<script>
import { formatRelativeTime } from '@martin.ivanov.brandcompete/bcq-ui'

export default {
  name: 'PageExample',
  data () {
    return {
      openedAt: Date.now(),
      deployedAt: Date.now() - 3 * 60 * 60 * 1000
    }
  },
  computed: {
    fromCode () {
      return formatRelativeTime(this.deployedAt, { numeric: 'always' })
    }
  }
}
</script>
