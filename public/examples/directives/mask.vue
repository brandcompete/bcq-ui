<template>
  <bc-container :class="['p-4']">
    <!-- the dots are inserted while typing; mask-complete says whether every digit is filled -->
    <label for="example-date" :class="['block', 'mb-1']">Date</label>
    <input id="example-date" v-model="date" v-mask="'##.##.####'" @mask-complete="dateComplete = $event.detail" :class="['example-input']" />
    <p :class="['mt-2', 'mb-4']">{{ JSON.stringify(date) }}, complete: {{ dateComplete }}</p>
    <!-- the object form: letters uppercase, the pattern as placeholder -->
    <label for="example-iban" :class="['block', 'mb-1']">IBAN</label>
    <input id="example-iban" v-model="iban" v-mask="{ mask: 'AA## NNNN NNNN NNNN NNNN NN', case: 'upper', placeholder: '_' }" :class="['example-input']" />
    <p :class="['mt-2']">{{ JSON.stringify(iban) }}</p>
  </bc-container>
</template>
<script>
export default {
  name: 'PageExample',
  data () {
    return {
      date: '',
      dateComplete: false,
      iban: ''
    }
  }
}
</script>
<style>
.example-input
{
  width: 100%;
  max-width: 20rem;
  padding: 8px 10px;
  border: solid 1px rgba(128, 128, 128, 0.5);
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
}
</style>
