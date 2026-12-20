# `<bc-pricing-table>`, `<bc-pricing-plan>`

Notes for working on this part of the code. The general rules are in `AGENTS.md` at the repository root.

`<bc-pricing-table>` (ui) + `<bc-pricing-plan>`: the table `provide`s itself (`bcPricingTable`), and the plans read its `currentPeriod` (mirroring `v-model:period`; a period missing from new `periods` falls back to the first, emitted), `color` and `roundness` unless they have their own, and call `onPlanSelect()` so the table re-emits `select`. `price`/`period-label`/`price-note` are a value or an object keyed by period (`forPeriod()`); numeric prices go through `Intl.NumberFormat` (whole amounts without decimals). The plans are a CSS grid (`repeat(auto-fit, minmax(min(100%, min-plan-width), 1fr))`); a featured plan's border, badge and feature icons use `--bc-pricing-plan-accent(-text)-light/-dark`. A plan also works alone (`period` prop, no table).
