<template>
  <!-- decorative: faint particles drifting out of the logo, now and then a decay with a ring (becquerel: radioactivity) -->
  <canvas ref="canvas" aria-hidden="true" :class="['hero-particles', 'absolute']" />
</template>
<script>
// particles alive at most, new ones per second, and a decay (a burst and a ring) every few seconds
const MAX_PARTICLES = 90
const SPAWN_RATE = 14
const DECAY_INTERVAL = [3500, 7000]
const DECAY_PARTICLES = 8
const LIFE = [3.5, 7]
const SPEED = [14, 46]
const SPRITE_SIZE = 32

const random = ([min, max]) => min + Math.random() * (max - min)

export default {
  name: 'HeroParticles',
  props: {
    // false: no new particles (the sidebar logo turns it on while hovered)
    active: {
      type: Boolean,
      default: true
    },
    // the element the particles come out of
    source: {
      type: Function,
      default: null
    },
    // css colors, picked at random per particle
    colors: {
      type: Array,
      default () {
        return ['#42d392', '#5f8bef']
      }
    },
    // how far the particles and rings go, 1 for the hero
    spread: {
      type: Number,
      default: 1
    }
  },
  watch: {
    colors () {
      this.makeSprites()
    },
    // switched on: a decay right away; switched off: the particles already out fade, then the animation stops
    active (value) {
      if (value && this.sprites) {
        this.decay()
        this.nextDecay = performance.now() + random(DECAY_INTERVAL)
      }
      this.toggle()
    }
  },
  mounted () {
    // not reactive: animation state
    this.particles = []
    this.rings = []
    this.sprites = []
    this.frame = null
    this.lastTime = 0
    this.spawnCarry = 0
    this.nextDecay = 0
    this.visible = false
    this.origin = { x: 0, y: 0, radius: 0 }
    this.reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    this.reduced.addEventListener('change', this.toggle)
    this.makeSprites()
    this.measure()
    this.resizeObserver = new ResizeObserver(() => this.measure())
    this.resizeObserver.observe(this.$el.parentElement)
    // only while the hero is on screen and the tab is shown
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
    toggle () {
      const alive = this.active || this.particles.length > 0 || this.rings.length > 0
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
        this.rings = []
        this.draw()
      }
    },
    // the canvas in device pixels (at most 2x), and the logo's center in it
    measure () {
      const canvas = this.$refs.canvas
      const parent = this.$el.parentElement
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const width = parent.clientWidth
      const height = parent.clientHeight
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      this.ratio = ratio
      this.width = width
      this.height = height
      const element = this.source && this.source()
      if (element) {
        const box = element.getBoundingClientRect()
        const parentBox = parent.getBoundingClientRect()
        this.origin = {
          x: box.left - parentBox.left + box.width / 2,
          y: box.top - parentBox.top + box.height / 2,
          radius: Math.min(box.width, box.height) / 3
        }
      } else {
        this.origin = { x: width / 2, y: height / 4, radius: 20 }
      }
    },
    // a soft dot per color, drawn once: drawImage of a sprite is much cheaper than a gradient or shadowBlur per particle
    // two looks: a white-hot center on dark backgrounds, plain color on light ones
    makeSprites () {
      this.sprites = this.colors.map(color => ({
        color,
        dark: this.makeSprite(color, true),
        light: this.makeSprite(color, false)
      }))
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
    spawn (speedFactor = 1) {
      if (this.particles.length >= MAX_PARTICLES || !this.sprites.length) {
        return
      }
      const angle = Math.random() * Math.PI * 2
      const speed = random(SPEED) * speedFactor * this.spread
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
        life: random(LIFE),
        sprite: this.sprites[Math.floor(Math.random() * this.sprites.length)]
      })
    },
    decay () {
      Array.from({ length: DECAY_PARTICLES }).forEach(() => this.spawn(2.2))
      const sprite = this.sprites[Math.floor(Math.random() * this.sprites.length)]
      this.rings.push({ age: 0, life: 1.6, color: sprite ? sprite.color : '#fff' })
    },
    tick (time) {
      const delta = Math.min((time - this.lastTime) / 1000, 0.05)
      this.lastTime = time
      if (this.active) {
        this.spawnCarry += delta * SPAWN_RATE
        while (this.spawnCarry >= 1) {
          this.spawn()
          this.spawnCarry -= 1
        }
        if (time >= this.nextDecay) {
          if (this.nextDecay) {
            this.decay()
          }
          this.nextDecay = time + random(DECAY_INTERVAL)
        }
      }
      this.particles = this.particles.filter(particle => {
        particle.age += delta
        const cos = Math.cos(particle.spin * delta)
        const sin = Math.sin(particle.spin * delta)
        const vx = particle.vx * cos - particle.vy * sin
        particle.vy = particle.vx * sin + particle.vy * cos
        particle.vx = vx
        particle.x += particle.vx * delta
        particle.y += particle.vy * delta
        return particle.age < particle.life
      })
      this.rings = this.rings.filter(ring => {
        ring.age += delta
        return ring.age < ring.life
      })
      this.draw()
      // switched off and everything faded: stop until switched on again
      if (!this.active && !this.particles.length && !this.rings.length) {
        this.frame = null
        return
      }
      this.frame = requestAnimationFrame(this.tick)
    },
    draw () {
      const canvas = this.$refs.canvas
      if (!canvas) {
        return
      }
      const context = canvas.getContext('2d')
      context.setTransform(this.ratio, 0, 0, this.ratio, 0, 0)
      context.clearRect(0, 0, this.width, this.height)
      // light on dark adds up; on a light background plain blending keeps the colors
      const dark = !!this.$el.closest('.bc-app-theme-dark')
      context.globalCompositeOperation = dark ? 'lighter' : 'source-over'
      this.rings.forEach(ring => {
        const progress = ring.age / ring.life
        context.globalAlpha = (1 - progress) * (dark ? 0.35 : 0.5)
        context.strokeStyle = ring.color
        context.lineWidth = 1.5
        context.beginPath()
        context.arc(this.origin.x, this.origin.y, this.origin.radius + progress * 220 * this.spread, 0, Math.PI * 2)
        context.stroke()
      })
      this.particles.forEach(particle => {
        // fade in quickly, out slowly
        const progress = particle.age / particle.life
        const fade = Math.min(1, particle.age * 3) * (1 - progress)
        context.globalAlpha = fade * (dark ? 0.8 : 0.55)
        const size = particle.size * (1 + progress * 0.5)
        context.drawImage(dark ? particle.sprite.dark : particle.sprite.light, particle.x - size, particle.y - size, size * 2, size * 2)
      })
      context.globalAlpha = 1
      context.globalCompositeOperation = 'source-over'
    }
  }
}
</script>
<style>
.hero-particles
{
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
