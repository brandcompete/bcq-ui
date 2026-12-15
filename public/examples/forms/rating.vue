<template>
  <bc-container :class="['p-4']">
    <bc-grid>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-rating v-model:value="product" label="Rate this product" hint="Click a half star" half-increments />
        <p :class="['mt-2', 'opacity-70']">Rating: {{ product }} of 5</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-rating v-model:value="support" label="Support" icon="heart" color-selected="#e02e2a" no-rating />
        <p :class="['mt-2', 'opacity-70']">{{ support ? `Rating: ${support}` : 'No rating yet' }}</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-rating v-model:value="difficulty" label="Difficulty" icon="fire" color-selected="#9250f7" :items="3" :icons-size="3" />
        <p :class="['mt-2', 'opacity-70']">Difficulty: {{ difficulty }} of 3</p>
      </bc-grid-col>
      <bc-grid-col :span="12" :md="6" :class="['p-2']">
        <bc-rating :value="3.7" label="Average (read only)" disabled />
        <p :class="['mt-2', 'opacity-70']">3.7 of 5 from 128 reviews</p>
      </bc-grid-col>
    </bc-grid>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      product: 3.5,
      support: 0,
      difficulty: 2
    }
  }
}
</script>
