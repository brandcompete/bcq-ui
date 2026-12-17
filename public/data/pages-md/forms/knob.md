The <code>knob</code> <a href="/forms" v-link>component</a> is a rotary control for values in a range, such as
volume, gain or a thermostat. Users turn it by dragging around its center (or up and down with
<code>drag-mode="vertical"</code>), with the mouse wheel, or with the arrow, Page Up/Down, Home and End keys. The value is
a <code>v-model</code> between <code>min</code> and <code>max</code> in <code>step</code>s, shown in the middle and
formatted by <code>value-template</code>; the default slot can replace it. <code>angle-range</code>, tick marks, sizes
and the UI colors shape its look; <code>appearance="cap"</code> draws a physical knob instead, as on the amp below and the
<a href="/ui/pedalboard" v-link>pedalboard</a>'s pedals. Screen readers announce it as a slider.
