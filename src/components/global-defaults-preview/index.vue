<template>
  <!-- the root of a separate app (src/pages/api/global-defaults.vue mounts it with app.use(BcqUi, options)): no tag
       below sets roundness, size, variant, locale or labels, they all come from the app's defaults -->
  <bc-container :class="['global-defaults-preview']">
    <bc-async-form :form-data="{ name, email, date, amount }" @submit="onSubmit">
      <bc-grid>
        <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
          <bc-text-field v-model:value="name" label="Name" :rules="['required']" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
          <bc-text-field v-model:value="email" label="Email" :rules="['required', 'email']" />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
          <bc-date-picker v-model:value="date" label="Start date" clearable />
        </bc-grid-col>
        <bc-grid-col :xl="6" :lg="6" :md="12" :sm="12" :xs="12" :class="['p-2']">
          <bc-number-field v-model:value="amount" label="Budget" :format-options="{ style: 'currency', currency: 'EUR' }" />
        </bc-grid-col>
        <bc-grid-col :span="12" :class="['p-2', 'flex', 'flex-wrap', 'gap-2']">
          <bc-btn type="submit">Submit</bc-btn>
          <bc-btn color="secondary" @click="ask">$bcq.confirm()</bc-btn>
        </bc-grid-col>
      </bc-grid>
    </bc-async-form>
    <bc-confirm-dialog />
  </bc-container>
</template>
<script>
export default {
  name: 'GlobalDefaultsPreview',
  data () {
    return {
      name: '',
      email: '',
      date: '2026-12-24',
      amount: 1250.5
    }
  },
  methods: {
    onSubmit () {
      this.$bcq.confirm({ title: 'Submitted', message: `${this.name}, ${this.email}` })
    },
    ask () {
      this.$bcq.confirm({ title: 'Delete the draft?', message: 'The buttons use the labels from the defaults.' })
    }
  }
}
</script>
