# Reading and reproducing the data

The archive uses the [Dec. 16, 2026 engine](https://github.com/quarterback/wasabi/tree/e88ed7384dac29ba36e6c9d2c26e39e8e1dae0a7). From the repository root, run `node research/reproduce.mjs` with Node 20 or later. It recomputes and compares the two simulated CSV files byte for byte. Use `--write` only to replace the tables in a working copy. For a later release, retain this snapshot and name the new revision. The script leaves [published.csv](published.csv) untouched.

## Design

Each case replays seeds 1–20 through six shows. Within a seed, the baseline and test start with the same crowd. The open sale uses arrival order, 60-second holds and no extra checks or payment limit. Each side evolves independently. The 1,320 rows reuse seeds and earlier shows influence later shows. Treat the 20 seasons per case as paired scenarios. Do not treat every row as an independent trial or add repeated baselines across cases.

Defaults include 1,200 seats, an $80 face price, first-show demand for 1,800 seats before affordability checks, 180 initial automated orders, 48 ordinary broker orders and 12 four-seat wholesale allocations. The synthetic model sets initial broker payment token reuse probability to 75%, fan sharing to 9%, fan check success to 96%, automated success to 32% and ordinary broker success to 85%. It assigns a five-cent cost to each check and an $8 price to an additional account. See [the scenarios](../reproduce.mjs) for exact overrides and [the simulator](../../worker/opening.js) for timing assumptions.

| Case | Test |
|---|---|
| draw | Ten-second draw alone |
| limit | Four seats across active holds and purchases per payment token |
| fixedLimit | Same limit with adaptation off on both sides |
| review | Additional verification alone |
| equalPass | Verification alone with fan and automated success both at 96% |
| short | 20-second holds alone |
| combined | Limit and verification |
| noSharing | Combined with broker payment token reuse set to zero. Devices can still be shared. |
| singleTokenFamilies | Combined with fan payment token sharing set to zero |
| noBots | Combined with no automated orders on either side. Ordinary brokers and wholesale allocations remain. |
| identical | Both sides use open sale rules. All outcomes must match. |

## Columns

[paired.csv](paired.csv) gives each measure twice. The prefixes `base_` and `test_` identify the two sales. All measures describe one show.

| Measure | Meaning |
|---|---|
| botSeats, fanSeats, manualSeats | Paid public sale seats by initial buyer class, excluding presale and subsequent transfers |
| attendance | Seats scanned at the door, including presales and resale buyers |
| fanDenied, fanTimeouts | Fan orders explicitly denied or allowed to expire, respectively. Neither counts every unsuccessful fan. |
| fanChecks, checks, checkCost | Fan orders checked, all orders checked and total assumed cost in US cents |
| botSeconds, recovered | Automated reservation time in seat-seconds and expired seats subsequently purchased by fans |
| profit, primaryGross | Simulated broker net cash after added accounts and gross primary sales including presales, both in US dollars. Operating overhead is excluded. |
| acquired | Additional accounts bought after the show |
| botSeatsPrevented | Baseline automated seats minus test automated seats. Negative means more automated purchases. |
| fanSeatsDelta, admissionDelta | Test minus baseline for fan purchases and admissions |

[summary.csv](summary.csv) averages across seeds for each case and show. The three signed differences above retain their signs. *fanTimeoutsDelta* is test minus baseline. *deniedFanOrders*, *fanChecks* and *checkCostCents* are test levels. *minPrevented* and *maxPrevented* give observed extremes across seeds. *runsWithFewerBotSeats* counts strictly positive reductions. The ranges describe these simulations only.

[published.csv](published.csv) records the source, year, measure, relation to the reported value, unit, scope, location in the source and URL. The FTC figure is a lower bound from allegations. Study estimates and sample sizes have different denominators. None of the figures measures the share of Vancouver tickets bought by automated buyers.
