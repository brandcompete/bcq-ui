// the value bubbles beside the thumbs of <bc-slider> and <bc-range-slider> (above them, right of them when vertical),
// and the positions along the track they share with the selected range
const TOOLTIP_GAP = 8
// the bubble's height (12px text, line height 1.2, 4px padding) and arrow, kept free above the track when persistent
const TOOLTIP_HEIGHT = 30

const sliderTrack = {
  computed: {
    tooltipCssClasses () {
      return [
        `${this.baseCss}-value-tooltip`,
        this.persistentTooltip ? `${this.baseCss}-value-tooltip-persistent` : null,
        'absolute',
        'pointer-events-none'
      ]
    },
    // persistent bubbles above a horizontal track would cover the label: the track cell makes room for them (the min/max
    // label cells too, so they stay level with the track)
    trackCellStyle () {
      if (!this.tooltip || !this.persistentTooltip || this.vertical) {
        return null
      }
      return {
        paddingTop: `${Math.ceil(this.height / 2 + TOOLTIP_GAP + TOOLTIP_HEIGHT)}px`
      }
    },
    // a vertical input, centered in its rail (its track as wide as the track height; the thumbs overlap)
    verticalInputStyle () {
      return {
        position: 'absolute',
        top: 0,
        left: `${this.height / 2}px`,
        width: `${this.height}px`,
        height: '100%'
      }
    },
    // the vertical track: as long as `length`, as wide as the thumb
    verticalRailStyle () {
      return {
        height: this.length,
        width: `${this.height * 2}px`
      }
    }
  },
  methods: {
    // a value as a share of the track, 0 to 1
    valueRatio (value) {
      const min = parseFloat(this.min)
      const max = parseFloat(this.max)
      return max > min ? Math.min(Math.max((parseFloat(value) - min) / (max - min), 0), 1) : 0
    },
    // where the center of a value's thumb is along the track: it runs from half a thumb inside one end to half a thumb
    // inside the other (the thumb is twice the track's height)
    thumbOffset (value) {
      const thumb = this.height * 2
      return `calc(${thumb / 2}px + (100% - ${thumb}px) * ${this.valueRatio(value)})`
    },
    // the bubble over the thumb of a value, half a track beyond the thumb's edge
    tooltipStyle (value) {
      const offset = this.thumbOffset(value)
      if (this.vertical) {
        return {
          bottom: offset,
          left: `calc(100% + ${TOOLTIP_GAP}px)`
        }
      }
      return {
        left: offset,
        bottom: `calc(100% + ${this.height / 2 + TOOLTIP_GAP}px)`
      }
    },
    // an end of the selected range: the thumb's center, or the track's own end at min and max (hidden thumbs leave
    // no gap there); without a value (bc-slider's low end) the track's start
    rangeEdge (value) {
      if (value === null) {
        return '0px'
      }
      const ratio = this.valueRatio(value)
      if (ratio === 0) {
        return '0px'
      }
      return ratio === 1 ? '100%' : this.thumbOffset(value)
    },
    // the selected range of a horizontal track, drawn over the input's track (after it)
    horizontalRangeStyle (low, high) {
      const height = this.height
      return {
        height: `${height}px`,
        width: `calc(${this.rangeEdge(high)} - ${this.rangeEdge(low)})`,
        marginLeft: this.rangeEdge(low),
        marginTop: `${height * -1}px`
      }
    },
    // the selected range of a vertical track, from the bottom
    verticalRangeStyle (low, high) {
      return {
        bottom: this.rangeEdge(low),
        height: `calc(${this.rangeEdge(high)} - ${this.rangeEdge(low)})`,
        left: `${this.height / 2}px`,
        width: `${this.height}px`
      }
    }
  }
}

export default sliderTrack
