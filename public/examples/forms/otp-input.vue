<template>
  <bc-container :class="['p-4']">
    <bc-otp-input ref="otp" v-model:value="code" :length="6" :separators="[3]" label="Verification code" hint="Sent to +49 151 •••• 4821" :error="error" :class="['mb-2']" @complete="verify" />
    <bc-container :class="['flex', 'gap-2', 'mb-4']">
      <bc-btn size="xs" variant="outline" icon-left="backspace" @click="reset">Clear</bc-btn>
    </bc-container>
    <p :class="['mb-4', 'opacity-70']">{{ status }}</p>
    <bc-otp-input v-model:value="pin" :length="4" label="PIN" mask characters="alphanumeric" uppercase roundness="full" size="40px" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      code: [],
      pin: [],
      error: false,
      status: 'Enter the 6-digit code (try 123456)'
    }
  },
  watch: {
    code () {
      this.error = false
    }
  },
  methods: {
    // complete gets the whole code as one string
    verify (value) {
      this.error = value !== '123456'
      this.status = this.error ? `${value} is not the right code` : 'Code verified'
    },
    reset () {
      this.$refs.otp.clear()
      this.status = 'Enter the 6-digit code (try 123456)'
    }
  }
}
</script>
