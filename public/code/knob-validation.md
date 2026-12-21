<bc-async-form :form-data="validation">
  <bc-knob
    v-model:value="validation.gain"
    name="gain"
    label="Gain"
    hint="0 to 10, at most 8"
    :min="0"
    :max="10"
    :step="0.5"
    :rules="gainRules"
    show-ticks
    min-max-labels />
  <bc-knob
    v-model:value="validation.output"
    name="output"
    label="Output"
    hint="Not above the gain"
    :min="0"
    :max="10"
    :step="0.5"
    :rules="outputRules"
    show-ticks
    min-max-labels />
  <bc-btn type="reset">Reset</bc-btn>
  <bc-btn type="submit">Submit</bc-btn>
</bc-async-form>

<script>
export default {
  data () {
    return {
      validation: { gain: 5, output: 3 },
      gainRules: [
        { max: 8, message: 'Above 8 the gain clips: turn it down' }
      ]
    }
  },
  computed: {
    outputRules () {
      return [
        value => value <= this.validation.gain || 'Keep the output at or below the gain'
      ]
    }
  }
}
</script>
