# Pedalboard follow-ups

Open ideas for `<bc-pedalboard>` and `<bc-stomp-box>` (docs page `/ui/pedalboard`). Done so far: control types,
footswitch modes, tap tempo, reordering, signal flow, cable colors, surface, amp head, 4x12 cabinet, tuner (display
only), controls dialogs, input/output icons, knob ticks, pedal info in the events, removing and inserting by dragging,
numbered slots, the board-level `change` event, parallel paths (`<bc-pedalboard-split>`), a straight 4x12.

## Fixes and checks

- The light theme, phones (wrapping, the dialogs, the 7em of room beside the input/output icons, maybe smaller icons
  or icons above/below the board on narrow screens), `direction="rtl"` and `surface` with the icons: never checked.
- The lead-out cable to the output icon crosses trailing empty slots: end the icon after the last slot, or route the
  cable along the gap below them.
- The thumbnail predates the head, the 4x12, the icons and the ticks: `npm run bcq:screenshot pedalboard`.

## Board

- Split follow-ups (`<bc-pedalboard-split>` is done: nesting, wrapping paths, moving, removing and inserting into
  paths): live make-room previews instead of the marker bar; empty slots inside paths; an amp's effects loop (pedals
  between the amp's send and return), which the link list could carry.
- Unplugging follow-ups (`unpluggable`, `v-model:unplugged` are done): a cable bypassing one pedal (re-patched around it), dragging a loose plug into another jack.
  of connections.
- Signal level: `signal-flow` pulses brighter/faster after a boost or overdrive, quieter after a gate, from a level the
  app passes per pedal.
- Board looks (`modern`, the plugin-like look and the default, is done; the classic look stays with `:modern="false"`): a power supply with daisy-chain cables to each pedal (the surfaces are done: slats, velcro, wood,
  perforated, rails, flight-case, diamond-plate, stage, the-shining).
- A text summary for screen readers: the chain in order with each pedal's state.

## Pedals

- A real tuner (one that listens; `<bc-guitar-tuner>` is a separate component that plays the notes): a `frequency` prop (Hz) with the note and cents computed, an adjustable A4 (440); getting the frequency
  from a microphone stays the app's job.
- Presets: saving and recalling a board's state (on/off, control values); the state is already in the app's v-models,
  so probably a docs example rather than library code.
- A Web Audio example: a runnable example where the board processes the microphone or a file (gain, delay, filter
  nodes driven by the events); the library itself stays out of audio.
- Bypass looks: a true-bypass/buffered label, a `disabled` pedal shown unplugged (LED dark, cables greyed).
- More unit types: a looper (record/play/stop on the LED), a multi-switch pedal (two or three footswitches), a combo
  amp (head and speaker in one box).
