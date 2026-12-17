# Testing a concert sale before checkout

Run `npm start` and open [Sale lab](http://localhost:5173/lab). Pick a seat and follow every reservation on it. Select a denied fan to see what the system observed and how the same order fared in the open sale. A denial can happen even when someone else in the party's household made the earlier purchase.

## Three experiments

1. Turn on only the four-seat limit. Compare shows 1 and 6. Repeat with adaptation off to separate broker responses from changes in demand. Inspect the shared payment tokens that cost fans their orders.
2. Turn on only verification. Change the automated pass rate from 32% to 96%. This tests how much the result depends on the check itself. The gate chooses whom to check. The simulator supplies each outcome.
3. Turn on only short holds. Join at second 2 in block 12 with two people and a 24-second checkout at seed 471, show 1. Request the hold, then complete checkout. Look for the party that takes the released seats. The visitor only seeks seats in the chosen block.

### Results across seeds 1 through 20

Run `node benchmark.mjs 20 1` and `node benchmark.mjs 20 6` for CSV output. Each row below averages paired runs with the default crowd. Negative values in the first two numeric columns mean automated buyers bought more seats. Denials count fan orders, including orders that would have missed out anyway.

| Test | Fewer bot seats, show 1 | Fewer bot seats, show 6 | Change in fan seats, show 6 | Fan orders denied, show 6 | Change in admissions, show 6 |
|---|---:|---:|---:|---:|---:|
| Ten-second draw | 1 | 59.2 | +47.15 | 0 | +9.95 |
| Four-seat limit | 197.7 | 0 | +0.60 | 26.65 | −0.55 |
| Verification | 119 | 198.4 | +194.25 | 1.50 | +46.75 |
| Verification with equal fan and bot pass rates | 9.5 | 74.2 | +82.50 | 1.50 | +18.05 |
| Short holds | 0 | −24 | −48.80 | 0 | −12.65 |
| Limit and verification | 207.8 | 67.7 | +57.10 | 26.40 | +16.55 |

These are synthetic scenarios. Runs share initial populations and random draws. Later shows include the cumulative effects of each policy. With limits enabled, profitable brokers can buy additional accounts after denials. The simulation assumes these accounts reduce payment token reuse. Verification alone changes participation through profits but does not trigger account purchases. That asymmetry can change which policy ranks first. Revisit it with observed data before choosing a policy.

## How the experiment works

[Wasabi](../worker/index.js) supplies the crowd, presales, broker finances, resale and admission. [The lab](../worker/lab.js) starts each side independently. [The opening](../worker/opening.js) simulates requests, delays, abandonment, payment failure, retries and contiguous seat allocation. Orders arrive over 30 seconds. The queue offers seats through second 120. Holds expire before a payment at the same second. A ten-second draw shuffles priority within each group using a seeded rank.

[The gate](../worker/gate.js) counts distinct accounts per payment token and device. Two of three signals trigger a six-second check. The signals are a reused payment token, a device seen on at least three accounts and a session of two seconds or less without edits. A separate limit counts held and paid seats per payment token. Expiration restores the allowance. The gate never sees the buyer class, willingness to pay or future outcomes.

[The evaluator](../worker/evaluate.js) uses buyer labels to measure harm and capture. One seat held for ten seconds contributes ten seat-seconds. Fan gains and losses count seats in orders that succeeded on only one side. A timeout, an explicit denial and an unfilled order are distinct. Admission includes the presale and resale. Check costs exclude labor, infrastructure and support.

## Interface for the redesign

Use `GET /lab/run?seed=471&show=1&review=1&limit=0`. The existing `/run` remains available for the original season view.

- Set each of `batch`, `review`, `limit` and `short` to 0 or 1. Review and limit default on. The baseline always uses arrival order and 60-second holds.
- Set `reuse`, `falsegroup`, `botPass` and `fanPass` as percentages. Other brokers pass 85% of checks. Set `cents` for the cost per check. Existing crowd and resale settings include `pressure`, `demand`, `event`, `acct`, `adapt`, `direct`, `cut` and `cap`.
- Include `join=2&block=11&party=2&checkout=24` to add order 99001. Block indices start at zero. Set `cancel=1` to leave a hold unpaid. Checkout replays the same inputs with payment enabled. No state persists.
- Read `base` and `test` for each replay. Each has `season` summaries and selected-show `metrics`, `decisions`, `kinds`, `initial`, `events` and `after`. Buyer classes 1, 2 and 3 mean fan, automated broker and other broker. `comparison.costPerPrevented` is cents per net automated seat prevented or null when the reduction is zero or negative.
- Public sale events contain [second, order ID, action, first seat index, party size, reason]. A first index of −1 means no reservation. Use these timestamps through second 180. Presale and downstream rows contain [phase, seat index, state, owner ID, dollars, action code]. Phase 0 is presale. Phases 31–34 represent returns, two resale rounds and admission. They follow checkout in that order.

## Research behind the choices

[Budish, Cramton and Shim](https://doi.org/10.1093/qje/qjv027) motivate grouping orders to reduce speed advantages. Wasabi uses a fixed-price draw. [FRAUDAR](https://www.cs.cmu.edu/~christos/PUBLICATIONS/kdd16-fraudar.pdf) motivates looking for shared connections. The gate uses simple counters. [ScalpWatch](https://ieeexplore.ieee.org/abstract/document/11542654) and [Liu et al.](https://www.usenix.org/conference/usenixsecurity24/presentation/liu-yijing) provide context for transaction behavior and organized purchasing. [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Bot_Management_and_Anti-Automation_Cheat_Sheet.html) informs the inventory controls.

These sources motivate experiments. The thresholds, timing, costs, account sharing and pass rates are model assumptions. No live ticketing service, payment system or identity provider participates.
