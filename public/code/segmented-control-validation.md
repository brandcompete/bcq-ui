<bc-async-form :form-data="validation">
  <bc-segmented-control
    v-model:value="validation.plan"
    name="plan"
    label="Plan"
    :items="['Free', 'Pro', 'Team']"
    :rules="['required']"
    block />
  <bc-segmented-control
    v-model:value="validation.delivery"
    name="delivery"
    label="Delivery"
    hint="Pickup is closed this week"
    :items="deliveryItems"
    :rules="deliveryRules"
    block />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { plan: null, delivery: null },
      deliveryItems: [
        { value: 'standard', label: 'Standard', icon: 'truck-outline' },
        { value: 'express', label: 'Express', icon: 'truck-fast-outline' },
        { value: 'pickup', label: 'Pickup', icon: 'store-outline' }
      ],
      deliveryRules: [
        { required: true, message: 'Choose a delivery' },
        value => value !== 'pickup' || 'Pickup is closed this week: choose a delivery'
      ]
    }
  }
}
</script>
