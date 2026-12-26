<template>
  <bc-container :class="['p-4']">
    <form @submit.prevent="saved = true">
      <bc-fieldset legend="Contact" icon="account-outline" description="How we can reach you" badge="Required">
        <bc-grid :gutter="2">
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
            <bc-text-field v-model:value="name" label="Name" autocomplete="name" />
          </bc-grid-col>
          <bc-grid-col :xl="6" :lg="6" :md="6" :sm="12" :xs="12">
            <bc-text-field v-model:value="email" label="E-mail" type="email" autocomplete="email" />
          </bc-grid-col>
        </bc-grid>
      </bc-fieldset>
      <bc-fieldset v-model:expanded="moreOpen" legend="More options" icon="tune" collapsible variant="soft" color="discovery" :class="['mt-4']">
        <bc-checkbox v-model:checked="newsletter" label="Send me the newsletter" />
        <template v-slot:footer>
          <bc-btn type="submit" size="sm">Save</bc-btn>
        </template>
      </bc-fieldset>
    </form>
    <p :class="['opacity-70', 'mt-3']">More options {{ moreOpen ? 'open' : 'closed' }}{{ saved ? ' · saved' : '' }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      name: '',
      email: '',
      newsletter: false,
      moreOpen: true,
      saved: false
    }
  }
}
</script>
