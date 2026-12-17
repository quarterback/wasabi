# How Wasabi started

A December 2026 [report from Vancouver](https://www.sportspagebc.ca/news/vancouver-whitecaps-mls-cuo-final-tickets-scalpers-charm-city) described blocks of tickets listed for resale ahead of the MLS Cup. The reporter could see the listings. He couldn't establish how the brokerage acquired the seats. That gap led to the first question behind Wasabi. **How many seats could commercial buyers still acquire if a ticket seller stopped every automated order?**

A broker can also buy through ordinary accounts, receive an allocation before the public sale or make an offer to an existing ticket holder. Each route calls for a different response. Wasabi uses synthetic concerts so a reader can follow a seat all the way through the sale and see which route a rule affects.

## The original example

The Dec. 15 project brief imagined two $80 tickets listed at $190 each. A household could afford $100 per seat and needed to arrange childcare by Wednesday. By Friday the asking price fell to $60. The household had made other plans.

That example explains why the project counts people at the door. It was a thought experiment. The current simulation uses a simpler purchase deadline and two resale rounds. It does not model childcare or reproduce an actual concert.

The next question was where a seller could intervene **before a buyer controls a seat**. The [season model](../docs/aar/2026-12-16-season-and-adaptive-brokers.md) lets commercial buyers respond to earlier results. The [Sale Lab](../docs/sale-lab.md) adds a decision before reservation and records the outcome of each order. Only the evaluator can look up which shoppers were automated.

## A demonstration for a talk

Run the four-seat payment limit as the only defense. Compare the first and sixth concerts. Repeat with broker adaptation switched off. A positive number means automated buyers paid for fewer seats than in the corresponding open sale.

| Mean reduction in automated seats | Show 1 | Show 2 | Show 3 | Show 4 | Show 5 | Show 6 |
|---|---:|---:|---:|---:|---:|---:|
| Brokers adjust after each show | 197.7 | 13.9 | 36.3 | 30.4 | 0.3 | 0.0 |
| Brokers keep their original behavior | 197.7 | 193.9 | 199.1 | 198.4 | 208.3 | 202.4 |

The zero hides considerable variation. At show six the limit reduced automated purchases in eight of 20 runs. Outcomes ranged from 78 additional automated seats to 64 fewer. The limit also denied an average of 26.65 fan orders. Some of those fans would have missed out in the open sale too.

The experiment assumes profitable brokers can acquire accounts that reduce payment token reuse. Adaptation also changes order volume. Switching it off changes both behaviors. The comparison shows how much the conclusion depends on that model. It cannot predict the performance of a particular ticket seller.

For a second example, compare verification alone with the same check when automated buyers pass as often as fans. The average reduction at the first show falls from 119 seats to 9.5. An operator would need to measure those pass rates before estimating the value of a check.

## Files to cite or reuse

- [Reading file](sources.md) connects each paper, government record and news story to a design decision or limitation. Full texts link to the authors or publishers where available.
- [Published figures](data/published.csv) collects selected numbers with source URLs and scope. These are manually transcribed reference points.
- [Summary results](data/summary.csv) contains 66 rows for charts. Filter by case and order by show.
- [Paired results](data/paired.csv) contains 1,320 comparisons. Filter by case, show and seed to inspect each result.
- [Data dictionary](data/README.md) explains the controls, units, signs and assumptions.
- [Experiment script](reproduce.mjs) regenerates both simulation tables without network access.

Suggested attribution for slides — *Wasabi, Ticket Window, Sale Lab v0.3.0, Dec. 16, 2026. Synthetic concert sales, 20 paired seeds per scenario. [Engine revision e88ed73](https://github.com/quarterback/wasabi/tree/e88ed7384dac29ba36e6c9d2c26e39e8e1dae0a7).* Cite the original publisher for external figures.
