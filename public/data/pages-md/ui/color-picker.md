The <code>color-picker</code> <a href="/ui" v-link>component</a> opens a panel for choosing a
<a href="/content/colors" v-link>color</a> in hex, rgb(a), hsl(a), lab or one of the CSS named colors. The
<code>v-model:value</code>'s format is detected and kept: an <code>hsl()</code> value opens with hue, saturation and
lightness sliders for fine tuning, and picked colors come back as <code>hsl()</code> too. A dropdown converts the
value to another format, unless <code>allow-format-change</code> is off. The panel also has a saturation and brightness
area, hue and alpha sliders, a text field taking any supported color, optional swatches and, where the browser
supports it, an eye dropper.
