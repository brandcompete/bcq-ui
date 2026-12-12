The <code>color-picker</code> <a href="/ui" v-link>component</a> opens a panel for choosing a
<a href="/content/colors" v-link>color</a>. The <code>v-model:value</code>'s format is detected and kept: an
<code>hsl()</code> value opens with hue, saturation and lightness sliders for fine tuning, and picked colors come back as
<code>hsl()</code> too. A dropdown converts the value to another format, unless <code>allow-format-change</code> is off.
The panel also has a saturation and brightness area, hue and alpha sliders, a text field taking any supported color,
optional swatches and, where the browser supports it, an eye dropper.

Supported color spaces: sRGB as hex, <code>rgb()</code>/<code>rgba()</code>, <code>hsl()</code>/<code>hsla()</code>
and the CSS named colors; CIE Lab as <code>lab()</code> and its polar form <code>lch()</code>; OKLab as
<code>oklch()</code>. Lab, LCH and OKLCH reach beyond sRGB: such values are kept as written, the preview shows them
clipped into sRGB, and the out-of-sRGB parts of their sliders are hatched (striped): colors most screens can't show,
replaced by the nearest one they can. Hovering such a slider says so.
