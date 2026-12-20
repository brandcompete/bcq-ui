# Pedalboard follow-ups

Open ideas for `<bc-pedalboard>` and `<bc-stomp-box>` (docs page `/ui/pedalboard`). Done so far: control types,
footswitch modes, tap tempo, reordering, signal flow, cable colors, surface, amp head, 4x12 cabinet, tuner (display
only), controls dialogs, input/output icons, knob ticks, pedal info in the events, removing and inserting by dragging,
numbered slots, the board-level `change` event.

## Fixes and checks

- The light theme, phones (wrapping, the dialogs, the 7em of room beside the input/output icons, maybe smaller icons
  or icons above/below the board on narrow screens), `direction="rtl"` and `surface` with the icons: never checked.
- The lead-out cable to the output icon crosses trailing empty slots: end the icon after the last slot, or route the
  cable along the gap below them.
- The thumbnail predates the head, the 4x12, the icons and the ticks: `npm run bcq:screenshot pedalboard`.

## Board

- Parallel paths: a split (A/B box) sending the signal into two rows that merge again, or an amp's effects loop
  (pedals between the amp's send and return). The biggest one: the cables stop being one chain.
- Unplugging a cable: a click pulls it out, skipping what follows or bypassing one pedal; `v-model:patched` as the list
  of connections.
- Signal level: `signal-flow` pulses brighter/faster after a boost or overdrive, quieter after a gate, from a level the
  app passes per pedal.
- Board looks: a power supply with daisy-chain cables to each pedal (the surfaces are done: slats, velcro, wood,
  perforated, rails, flight-case, diamond-plate, stage, the-shining).
- A text summary for screen readers: the chain in order with each pedal's state.

## Pedals

- A real tuner: a `frequency` prop (Hz) with the note and cents computed, an adjustable A4 (440); getting the frequency
  from a microphone stays the app's job.
- Presets: saving and recalling a board's state (on/off, control values); the state is already in the app's v-models,
  so probably a docs example rather than library code.
- A Web Audio example: a runnable example where the board processes the microphone or a file (gain, delay, filter
  nodes driven by the events); the library itself stays out of audio.
- Bypass looks: a true-bypass/buffered label, a `disabled` pedal shown unplugged (LED dark, cables greyed).
- More unit types: a looper (record/play/stop on the LED), a multi-switch pedal (two or three footswitches), a combo
  amp (head and speaker in one box).
