const sliderProps = {
  props: {
    block: {
      type: Boolean,
      default: true
    },
    color: {
      type: String,
      default: 'primary'
    },
    disabled: {
      type: Boolean,
      default: false
    },
    error: {
      type: Boolean,
      default: false
    },
    fontSize: {
      type: String,
      default: 'sm'
    },
    height: {
      type: Number,
      default: 8
    },
    hint: {
      type: String
    },
    inert: {
      type: Boolean,
      default: false
    },
    label: {
      type: String
    },
    labelsUppercase: {
      type: Boolean,
      default: false
    },
    // the track length when vertical
    length: {
      type: String,
      default: '200px'
    },
    max: {
      type: [
        Number,
        String
      ],
      default: 100
    },
    min: {
      type: Number,
      default: 0
    },
    minMaxLabels: {
      type: Boolean,
      default: true
    },
    name: {
      type: String
    },
    persistentTooltip: {
      type: Boolean,
      default: false
    },
    rounded: {
      type: Boolean,
      default: true
    },
    showSelectedRange: {
      type: Boolean,
      default: true
    },
    showThumb: {
      type: Boolean,
      default: true
    },
    step: {
      type: [
        Number,
        String
      ],
      default: 1
    },
    tooltip: {
      type: Boolean,
      default: true
    },
    variant: {
      type: String,
      default: 'solid'
    },
    vertical: {
      type: Boolean,
      default: false
    },
    width: {
      type: String
    }
  }
}

export default sliderProps
