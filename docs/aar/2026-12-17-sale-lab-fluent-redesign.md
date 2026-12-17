# After action record: Sale lab page redesign

Date: December 17, 2026

## What was asked

Implement the approved Sale lab layout (ultramarine, one map, defense list) as the real page at `/lab`. Follow Microsoft Fluent 2 rules and audit the result against the AntiSlopUI skill.

## What changed

- `worker/lab-page.js` only. The page markup and styles were rewritten. The script keeps every element id, the `/lab/run` fetch, the replay, the visitor order flow, order tracing, the results tables, CSV and run links.
- Layout: intro, then a 5 to 7 column workbench. The left column holds run controls and the defense table. The right column holds the headline number, the Open sale and Test rules switch, one seat map, the key, the replay slider and the time jumps. Results, order tracing, the visitor flow and the evidence notes follow, with different widths and spacing.
- The two maps are still drawn. The switch shows one at a time.
- The headline number is the automated seats paid under the selected side at the chosen second, with the other side in the sentence. The page opens at second 30.
- The defense table shows the 20 seed means for show 6 from this document set (`sale-lab.md`). Each row's checkbox is the same setting as before.
- Seat shapes now differ by buyer type (circle, square, diamond, ring) so color is never the only signal.
- "What changed by checkout" is now a list with the cost of checks and the cost per automated seat prevented in cents.
- Under reduced motion the Replay button becomes Next step and jumps between the time stops.
- Dynamic text in the order trail is escaped before it goes into the page.

## Fluent 2 rules applied

- Segoe UI first, system fonts as fallback.
- Type ramp sizes only: 12/16, 14/20, 16/22, 20/26, 40/52 and 68/92. Sentence case. Left aligned.
- Radius 6 on controls. Controls are lightest at rest, darker on hover and press, solid when selected, with a 3 pixel focus ring.
- Body text 7.5 to 1 on the page color. Muted text about 5 to 1. Map colors have shapes as well as hue.
- Semantic landmarks, labelled controls, grouped toggles with pressed state, status messages.

## AntiSlopUI audit

Hard gates and the delivery list were read from `SKILL.md` and applied by hand. The tell catalogue was not run in full.

- C1 indigo accent: OVERRIDE: brand: existing page tokens `#2734d4` and `#202caa`, and the owner's chosen palette. Recorded, not blocked.
- Display face: OVERRIDE: Segoe UI [prose: Fluent 2 was requested]. Inter and Geist are not used.
- Gradient text, gradients, glass, scaling hover, emoji icons, pill buttons, 3 column icon grid, purple left border: none present. The old left border on the order trail was removed.
- Motion: hover color change at 120ms, nothing else. Reduced motion handled.
- Invented proof: none. All figures come from the simulation or the benchmark table.
- Brand swap: the product name is in the header. UNVERIFIED by a human reviewer.
- Contrast pairs computed for white and soft text on `#2A2EF5`. Open seat dots on the page color are about 2 to 1. They show absence of a buyer, and the number beside the map carries the count.
- Not checked: Segoe UI rendering (not installed in the test browser), Safari and Firefox, a screen reader.

## What was checked

- `npm test`, `npm run build` and `npm run validate` pass.
- Page opened in Chromium at 1440 and 390 pixels wide. No script errors, no horizontal scroll. Seed 471, show 1 gives 94 automated seats under the test rules and 290 in the open sale at second 30, matching the design.
- Switched the side, jumped to Doors, selected a seat from the map and filtered to verification orders.

## Open

- The defense table figures are static. They do not update when a different show or seed is run.
- On narrow screens the results come before the controls.
