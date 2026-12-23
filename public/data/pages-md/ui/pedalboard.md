The <code>pedalboard</code> <a href="/ui" v-link>component</a> lines up guitar effect pedals, amps and cabinets and
connects them with patch cables, which can show the signal flowing; pedals can be dragged to another place, off the
board or onto it from a palette, into numbered empty slots, and a <code>&lt;bc-pedalboard-split&gt;</code> runs the
signal through two parallel paths. Each
<code>&lt;bc-stomp-box&gt;</code> has a name, a model, a color, jacks, an LED and a footswitch
(<code>v-model:on</code>, also momentary or with tap tempo), and its <code>controls</code> are
<a href="/forms/knob" v-link>knobs</a>, selectors, toggles or faders. Expression pedals have a rocking treadle, tuners a screen, amps open
their controls in a dialog. The board looks sleek as an audio plugin (<code>modern</code>), or classic, with
<code>battle-worn</code> pedals showing chipped paint and scratches.
