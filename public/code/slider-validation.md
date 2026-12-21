<bc-async-form :form-data="validation">
  <bc-slider
    v-model:value="validation.volume"
    name="volume"
    label="Volume"
    hint="Up to 80 protects your hearing"
    :rules="volumeRules" />
  <bc-slider
    v-model:value="validation.brightness"
    name="brightness"
    label="Brightness"
    validate-on="input"
    :rules="brightnessRules" />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { volume: 90, brightness: 50 },
      volumeRules: [
        { max: 80, message: 'Turn it down to {max} or less' }
      ],
      brightnessRules: [
        value => value >= 20 || 'Too dark to read: choose at least 20'
      ]
    }
  }
}
</script>
