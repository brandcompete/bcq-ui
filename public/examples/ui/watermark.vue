<template>
  <bc-container :class="['p-4']">
    <!-- around content, which stays clickable and selectable -->
    <bc-watermark text="Becquerel UI">
      <bc-card elevation="none">
        <bc-card-text :class="['p-4']">
          <bc-lorem-ipsum :repeats="4" />
          <bc-btn :class="['mt-3']" @click="clicks++">Clicked {{ clicks }} times</bc-btn>
        </bc-card-text>
      </bc-card>
    </bc-watermark>
    <bc-divider :class="['my-4']" />
    <!-- over an existing element -->
    <bc-card id="report" elevation="none">
      <bc-card-text :class="['p-4']">
        <bc-lorem-ipsum :repeats="4" />
      </bc-card-text>
    </bc-card>
    <bc-watermark target="#report" text="DRAFT" color="danger" size="4xl" :rotate="-30" :gap="[60, 40]" />
    <bc-divider :class="['my-4']" />
    <!-- over the whole page, in two lines -->
    <bc-checkbox v-model:checked="page" label="Cover the whole page" />
    <bc-watermark v-if="page" page :text="['ada@example.com', 'Internal use only']" size="sm" />
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      clicks: 0,
      page: false
    }
  }
}
</script>
