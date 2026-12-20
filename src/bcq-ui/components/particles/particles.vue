<template>
  <!-- decorative: soft dots drifting out of a point, now and then a burst with a ring; or (mode confetti) paper confetti
       shooting up and falling -->
  <canvas aria-hidden="true" :class="componentCssClasses" />
</template>
<script>
import methods from '../../mixins/methods'

const SPRITE_SIZE = 32
// a burst's particles are this much faster than the others
const BURST_SPEED = 2.2
const RING_LIFE = 1.6
// px a ring grows by (times spread)
const RING_GROWTH = 220
// confetti: px/s² of gravity, the share of speed lost per second to the air, the fastest fall in px/s
const GRAVITY = 900
const DRAG = 1.4
const TERMINAL_VELOCITY = 150
// a color name that isn't a CSS color is a theme color (--bg-<name>-solid)
const THEME_COLOR = /^[a-z][a-z0-9-]*$/

const random = ([min, max]) => min + Math.random() * (max - min)

// every bc-* component and directive the template uses is registered locally, so the component also works when
// imported on its own (without app.use(BcqUi)) and bundlers can leave out the components an app doesn't use
export default {
  name: 'BcParticles',
  mixins: [
    methods
  ],
  data () {
    return {
      baseCss: this.componentBaseCss('particles')
    }
  },
  watch: {
    colors: {
      deep: true,
      handler () {
        this.makeSprites()
      }
    },
    ringColor () {
      this.makeSprites()
    },
    // switched on: a burst right away; switched off: the particles already out fade, then the animation stops
    active (value) {
      if (value && this.sprites) {
        if (this.bursts) {
          this.burst()
        }
        this.nextBurst = performance.now() + random(this.burstInterval)
      }
      this.toggle()
    },
    source () {
      this.measure()
    },
    // the other kind of particles moves and draws differently: start afresh
    mode () {
      if (this.particles) {
        this.particles = []
        this.ringList = []
        this.draw()
      }
    }
  },
  computed: {
    isConfetti () {
      return this.mode === 'confetti'
    },
    componentCssClasses () {
      return [
        this.baseCss,
        `${this.baseCss}-${this.mode}`,
        this.fill ? `${this.baseCss}-fill` : null,
        'block',
        'pointer-events-none'
      ]
    }
  },
  props: {
    // false: no new particles (e.g. only while something is hovered); those already out fade
    active: {
      type: Boolean,
      default: true
    },
    burstInterval: {
      type: Array,
      default () {
        return [3500, 7000]
      }
    },
    burstSize: {
      type: Number,
      default: 8
    },
    bursts: {
      type: Boolean,
      default: true
    },
    // css colors or theme color names, or { color, weight } objects; picked at random per particle
    colors: {
      type: Array,
      default () {
        return ['#42d392', '#5f8bef']
      }
    },
    // over the positioned parent (absolute, inset 0); false: sized by the app's own css
    fill: {
      type: Boolean,
      default: true
    },
    life: {
      type: Array,
      default () {
        return [3.5, 7]
      }
    },
    maxParticles: {
      type: Number,
      default: 90
    },
    // glow: soft dots drifting out, bursts with rings; confetti: paper pieces shooting up from the source and falling
    mode: {
      type: String,
      default: 'glow',
      validator: value => ['glow', 'confetti'].includes(value)
    },
    rate: {
      type: Number,
      default: 14
    },
    // a css color or theme color name; none: a random particle color per ring
    ringColor: {
      type: String
    },
    rings: {
      type: Boolean,
      default: true
    },
    // where the particles come from: an element, a selector, a viewport point { x, y }, or a function returning one of
    // these; none: the center
    source: {
      type: [String, Object, Function]
    },
    // how far the particles and rings go
    spread: {
      type: Number,
      default: 1
    }
  },
  mounted () {
    // not reactive: animation state
    this.particles = []
    this.ringList = []
    this.sprites = []
    this.frame = null
    this.lastTime = 0
    this.spawnCarry = 0
    this.nextBurst = 0
    this.visible = false
    this.dark = this.isDark()
    this.origin = { x: 0, y: 0, radius: 0 }
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    this.reduced.addEventListener('change', this.toggle)
    this.makeSprites()
    this.measure()
    this.resizeObserver = new ResizeObserver(() => this.measure())
    this.resizeObserver.observe(this.$el)
    // only while on screen and the tab is shown
    this.intersectionObserver = new IntersectionObserver(entries => {
      this.visible = entries[0].isIntersecting
      this.toggle()
    })
    this.intersectionObserver.observe(this.$el)
    document.addEventListener('visibilitychange', this.toggle)
  },
  beforeUnmount () {
    cancelAnimationFrame(this.frame)
    this.resizeObserver.disconnect()
    this.intersectionObserver.disconnect()
    this.reduced.removeEventListener('change', this.toggle)
    document.removeEventListener('visibilitychange', this.toggle)
  },
  methods: {
    // public: one burst now (also while not active: the animation runs until it has faded)
    burst () {
      if (!this.sprites || this.reduced.matches) {
        return
      }
      // the source may have moved (scrolled, or a new one)
      this.measureOrigin()
      Array.from({ length: this.burstSize }).forEach(() => this.spawn(BURST_SPEED))
      if (this.rings && !this.isConfetti) {
        const sprite = this.pickSprite()
        this.ringList.push({ age: 0, color: this.ringStyle || (sprite ? sprite.color : '#fff') })
      }
      this.toggle()
    },
    isDark () {
      return !!this.$el.closest('.bc-app-theme-dark')
    },
    toggle () {
      const alive = this.active || this.particles.length > 0 || this.ringList.length > 0
      const run = alive && this.visible && !document.hidden && !this.reduced.matches
      if (run && !this.frame) {
        this.lastTime = performance.now()
        this.frame = requestAnimationFrame(this.tick)
      } else if (!run && this.frame) {
        cancelAnimationFrame(this.frame)
        this.frame = null
      }
      if (this.reduced.matches) {
        this.particles = []
        this.ringList = []
        this.draw()
      }
    },
    sourceElement () {
      const source = typeof this.source === 'function' ? this.source() : this.source
      if (typeof source === 'string') {
        return document.querySelector(source)
      }
      return source && source.$el ? source.$el : source
    },
    // the canvas in device pixels (at most 2x), and the source's center in it
    measure () {
      const canvas = this.$el
      const box = canvas.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(box.width * ratio)
      canvas.height = Math.round(box.height * ratio)
      this.ratio = ratio
      this.width = box.width
      this.height = box.height
      this.measureOrigin(box)
      this.draw()
    },
    // the source's center in the canvas: an element's, a viewport point's ({ x, y }), else the canvas's own
    measureOrigin (box = this.$el.getBoundingClientRect()) {
      const element = this.sourceElement()
      if (element && typeof element.x === 'number' && typeof element.y === 'number' && !element.getBoundingClientRect) {
        this.origin = { x: element.x - box.left, y: element.y - box.top, radius: 8 }
      } else if (element && element.getBoundingClientRect) {
        const sourceBox = element.getBoundingClientRect()
        this.origin = {
          x: sourceBox.left - box.left + sourceBox.width / 2,
          y: sourceBox.top - box.top + sourceBox.height / 2,
          radius: Math.min(sourceBox.width, sourceBox.height) / 3
        }
      } else {
        this.origin = { x: box.width / 2, y: box.height / 2, radius: Math.min(box.width, box.height) / 10 }
      }
    },
    // a canvas can't read css variables: the color is resolved on the canvas itself (theme colors in the current theme)
    resolveColor (color) {
      const canvas = this.$el
      const isTheme = THEME_COLOR.test(color) && !CSS.supports('color', color)
      canvas.style.color = isTheme ? `var(--bg-${color}-solid${this.dark ? '-dark' : ''})` : color
      const resolved = getComputedStyle(canvas).color
      canvas.style.color = ''
      return resolved
    },
    // a soft dot per color, drawn once: drawImage of a sprite is much cheaper than a gradient or shadowBlur per particle;
    // two looks: a white-hot center on dark backgrounds, plain color on light ones
    makeSprites () {
      if (!this.$el) {
        return
      }
      this.sprites = this.colors
        .map(item => typeof item === 'string' ? { color: item, weight: 1 } : { weight: 1, ...item })
        .filter(item => item.color && item.weight > 0)
        .map(item => {
          const color = this.resolveColor(item.color)
          return {
            color,
            weight: item.weight,
            sprite: this.makeSprite(color, this.dark)
          }
        })
      this.totalWeight = this.sprites.reduce((sum, sprite) => sum + sprite.weight, 0)
      this.ringStyle = this.ringColor ? this.resolveColor(this.ringColor) : null
    },
    makeSprite (color, dark) {
      const sprite = document.createElement('canvas')
      sprite.width = SPRITE_SIZE
      sprite.height = SPRITE_SIZE
      const context = sprite.getContext('2d')
      const half = SPRITE_SIZE / 2
      const gradient = context.createRadialGradient(half, half, 0, half, half, half)
      gradient.addColorStop(0, dark ? '#fff' : color)
      gradient.addColorStop(dark ? 0.15 : 0.35, color)
      gradient.addColorStop(1, 'transparent')
      context.fillStyle = gradient
      context.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE)
      return sprite
    },
    pickSprite () {
      let pick = Math.random() * this.totalWeight
      return this.sprites.find(sprite => {
        pick -= sprite.weight
        return pick < 0
      }) || this.sprites[this.sprites.length - 1]
    },
    spawn (speedFactor = 1) {
      if (this.particles.length >= this.maxParticles || !this.sprites.length) {
        return
      }
      if (this.isConfetti) {
        this.spawnConfetti(speedFactor > 1)
        return
      }
      const angle = Math.random() * Math.PI * 2
      const speed = random([14, 46]) * speedFactor * this.spread
      const start = this.origin.radius * (0.4 + Math.random() * 0.6)
      this.particles.push({
        x: this.origin.x + Math.cos(angle) * start,
        y: this.origin.y + Math.sin(angle) * start,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        // a slow turn: the paths curve a little
        spin: (Math.random() - 0.5) * 0.4,
        size: 3 + Math.random() * 7,
        age: 0,
        life: random(this.life),
        sprite: this.pickSprite()
      })
    },
    // a piece of paper shot upwards (a burst: wider and faster) from the source's edge
    spawnConfetti (burst) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * (burst ? 0.9 : 0.5)
      const speed = random(burst ? [380, 820] : [260, 560]) * Math.sqrt(this.spread)
      const round = Math.random() < 0.3
      const width = round ? random([6, 9]) : random([9, 15])
      this.particles.push({
        x: this.origin.x + (Math.random() - 0.5) * this.origin.radius,
        y: this.origin.y - this.origin.radius * 0.5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        round,
        width,
        height: round ? width : width * random([0.4, 0.7]),
        rotation: Math.random() * Math.PI * 2,
        turn: (Math.random() - 0.5) * 10,
        // the flip around its own axis (the piece's height scaled by its cosine)
        flip: Math.random() * Math.PI * 2,
        flipSpeed: random([4, 11]),
        sway: Math.random() * Math.PI * 2,
        age: 0,
        life: random(this.life),
        sprite: this.pickSprite()
      })
    },
    moveConfetti (particle, delta) {
      particle.vy = Math.min(particle.vy + GRAVITY * delta, TERMINAL_VELOCITY)
      particle.vx *= Math.max(0, 1 - DRAG * delta)
      // falling paper sways from side to side
      particle.x += (particle.vx + Math.sin(particle.age * 3 + particle.sway) * 30) * delta
      particle.y += particle.vy * delta
      particle.rotation += particle.turn * delta
      particle.flip += particle.flipSpeed * delta
      return particle.age < particle.life && particle.y < this.height + 20
    },
    drawConfetti (context) {
      this.particles.forEach(particle => {
        // fades out in the last quarter of its life
        const left = particle.life - particle.age
        context.globalAlpha = Math.min(1, left / (particle.life * 0.25))
        context.fillStyle = particle.sprite.color
        const cos = Math.cos(particle.rotation)
        const sin = Math.sin(particle.rotation)
        const flip = Math.cos(particle.flip)
        const ratio = this.ratio
        context.setTransform(ratio * cos, ratio * sin, -ratio * sin * flip, ratio * cos * flip, ratio * particle.x, ratio * particle.y)
        if (particle.round) {
          context.beginPath()
          context.arc(0, 0, particle.width / 2, 0, Math.PI * 2)
          context.fill()
        } else {
          context.fillRect(-particle.width / 2, -particle.height / 2, particle.width, particle.height)
        }
      })
      context.setTransform(this.ratio, 0, 0, this.ratio, 0, 0)
      context.globalAlpha = 1
    },
    tick (time) {
      const delta = Math.min((time - this.lastTime) / 1000, 0.05)
      this.lastTime = time
      if (this.active) {
        this.spawnCarry += delta * this.rate
        while (this.spawnCarry >= 1) {
          this.spawn()
          this.spawnCarry -= 1
        }
        if (time >= this.nextBurst) {
          if (this.nextBurst && this.bursts) {
            this.burst()
          }
          this.nextBurst = time + random(this.burstInterval)
        }
      }
      this.particles = this.particles.filter(particle => {
        particle.age += delta
        if (this.isConfetti) {
          return this.moveConfetti(particle, delta)
        }
        const cos = Math.cos(particle.spin * delta)
        const sin = Math.sin(particle.spin * delta)
        const vx = particle.vx * cos - particle.vy * sin
        particle.vy = particle.vx * sin + particle.vy * cos
        particle.vx = vx
        particle.x += particle.vx * delta
        particle.y += particle.vy * delta
        return particle.age < particle.life
      })
      this.ringList = this.ringList.filter(ring => {
        ring.age += delta
        return ring.age < RING_LIFE
      })
      this.draw()
      // switched off and everything faded: stop until switched on again
      if (!this.active && !this.particles.length && !this.ringList.length) {
        this.frame = null
        return
      }
      this.frame = requestAnimationFrame(this.tick)
    },
    draw () {
      const canvas = this.$el
      if (!canvas || !this.ratio) {
        return
      }
      // the theme changed: new sprites (theme colors differ per theme, and so does the look)
      const dark = this.isDark()
      if (dark !== this.dark) {
        this.dark = dark
        this.makeSprites()
      }
      const context = canvas.getContext('2d')
      context.setTransform(this.ratio, 0, 0, this.ratio, 0, 0)
      context.clearRect(0, 0, this.width, this.height)
      if (this.isConfetti) {
        this.drawConfetti(context)
        return
      }
      // light on dark adds up; on a light background plain blending keeps the colors
      context.globalCompositeOperation = dark ? 'lighter' : 'source-over'
      this.ringList.forEach(ring => {
        const progress = ring.age / RING_LIFE
        context.globalAlpha = (1 - progress) * (dark ? 0.35 : 0.5)
        context.strokeStyle = ring.color
        context.lineWidth = 1.5
        context.beginPath()
        context.arc(this.origin.x, this.origin.y, this.origin.radius + progress * RING_GROWTH * this.spread, 0, Math.PI * 2)
        context.stroke()
      })
      this.particles.forEach(particle => {
        // fade in quickly, out slowly
        const progress = particle.age / particle.life
        const fade = Math.min(1, particle.age * 3) * (1 - progress)
        context.globalAlpha = fade * (dark ? 0.8 : 0.55)
        const size = particle.size * (1 + progress * 0.5)
        context.drawImage(particle.sprite.sprite, particle.x - size, particle.y - size, size * 2, size * 2)
      })
      context.globalAlpha = 1
      context.globalCompositeOperation = 'source-over'
    }
  }
}
</script>
<style>
.bc-particles.bc-particles-fill
{
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
</style>
