<template>
  <!-- every page as a link, in rows drifting sideways. Paused on hover and while a link has the focus; under reduced
       motion the rows simply scroll. The second copy of each row only closes the loop: hidden and out of the Tab order -->
  <nav :aria-label="label" :class="['page-marquee', manual ? 'page-marquee-manual' : null]" @focusin="onFocusIn" @focusout="onFocusOut">
    <div v-for="(row, rowIndex) in rows" :key="rowIndex" ref="viewports" :class="['page-marquee-viewport']">
      <div :class="['page-marquee-track', rowIndex % 2 ? 'page-marquee-reverse' : null]" :style="{ animationDuration: `${row.length * secondsPerItem}s` }">
        <ul v-for="copy in 2" :key="copy" :aria-hidden="copy === 2 ? 'true' : null" :class="['page-marquee-list']">
          <li v-for="item in row" :key="item.path">
            <router-link v-bind="item.link" :tabindex="copy === 2 ? -1 : null" :class="['page-marquee-item', 'inline-flex', 'align-items-center', 'text-sm']">
              <bc-icon :name="item.icon" />
              <span>{{ item.title }}</span>
            </router-link>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>
<script>
export default {
  name: 'PageMarquee',
  data () {
    return {
      // while the keyboard is inside: the rows stand still and scroll, so the focused link can be shown
      manual: false
    }
  },
  props: {
    // rows of { path, title, icon, link }
    rows: {
      type: Array,
      default () {
        return []
      }
    },
    label: {
      type: String,
      default: 'All pages'
    },
    secondsPerItem: {
      type: Number,
      default: 2.5
    }
  },
  methods: {
    // each row keeps its place: the animation's offset becomes the scroll position
    onFocusIn ($event) {
      if (!this.manual) {
        const offsets = (this.$refs.viewports || []).map(viewport => {
          const track = viewport.firstElementChild
          return new DOMMatrixReadOnly(getComputedStyle(track).transform).m41
        })
        this.manual = true
        this.$nextTick(() => {
          (this.$refs.viewports || []).forEach((viewport, index) => {
            viewport.scrollLeft = -offsets[index]
          })
          this.reveal($event.target)
        })
      } else {
        this.reveal($event.target)
      }
    },
    reveal (target) {
      if (target && target.classList.contains('page-marquee-item')) {
        target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      }
    },
    // the animation goes on from where the rows were scrolled to (a negative delay starts it part way)
    onFocusOut ($event) {
      if (this.$el.contains($event.relatedTarget)) {
        return
      }
      const viewports = this.$refs.viewports || []
      const delays = viewports.map((viewport, index) => {
        const track = viewport.firstElementChild
        const half = track.scrollWidth / 2
        const duration = this.rows[index].length * this.secondsPerItem
        const progress = half ? (viewport.scrollLeft % half) / half : 0
        // the reversed rows run from -half to 0
        return -(index % 2 ? 1 - progress : progress) * duration
      })
      this.manual = false
      this.$nextTick(() => {
        viewports.forEach((viewport, index) => {
          viewport.scrollLeft = 0
          viewport.firstElementChild.style.animationDelay = `${delays[index]}s`
        })
      })
    }
  }
}
</script>
<style>
.page-marquee
{
  position: relative;
  display: grid;
  gap: 0.75rem;
  padding: 0.5rem 0;
}

/* the ends fade out */
.page-marquee .page-marquee-viewport
{
  overflow: hidden;
  mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
}

.page-marquee .page-marquee-track
{
  display: flex;
  width: max-content;
  animation: page-marquee-move linear infinite;
}

.page-marquee .page-marquee-reverse
{
  animation-name: page-marquee-move-reverse;
}

.page-marquee:hover .page-marquee-track
{
  animation-play-state: paused;
}

.page-marquee .page-marquee-list
{
  display: flex;
  gap: 0.75rem;
  list-style: none;
  margin: 0;
  padding: 0 0.75rem 0 0;
}

.page-marquee .page-marquee-item
{
  gap: 0.5rem;
  padding: 0.4rem 0.9rem;
  border: 1px solid var(--home-border, rgba(127, 127, 127, 0.25));
  border-radius: 999px;
  background: var(--home-surface, transparent);
  color: inherit;
  text-decoration: none;
  white-space: nowrap;
  transition: border-color 0.2s, background-color 0.2s;
}

.page-marquee .page-marquee-item:hover
{
  border-color: var(--home-green, currentColor);
}

.page-marquee .page-marquee-item:focus-visible
{
  box-shadow: 0 0 0 2px var(--home-green, currentColor);
}

.page-marquee .page-marquee-item .bc-icon
{
  opacity: 0.7;
}

/* keyboard inside, or reduced motion: still rows that scroll */
.page-marquee-manual .page-marquee-viewport
{
  overflow-x: auto;
  scrollbar-width: none;
}

.page-marquee-manual .page-marquee-track
{
  animation: none;
}

@keyframes page-marquee-move
{
  from
  {
    transform: translateX(0);
  }

  to
  {
    transform: translateX(-50%);
  }
}

@keyframes page-marquee-move-reverse
{
  from
  {
    transform: translateX(-50%);
  }

  to
  {
    transform: translateX(0);
  }
}

@media (prefers-reduced-motion: reduce)
{
  .page-marquee .page-marquee-viewport
  {
    overflow-x: auto;
  }

  .page-marquee .page-marquee-track
  {
    animation: none;
  }

  /* nothing moves: no copy to loop */
  .page-marquee .page-marquee-list[aria-hidden]
  {
    display: none;
  }
}
</style>
