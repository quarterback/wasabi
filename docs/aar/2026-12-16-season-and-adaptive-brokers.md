# After action record: season, adaptive brokers, mechanisms, blocked fans

Date: December 16, 2026
Version: 0.1.0 to 0.2.0

## What was asked

Make four changes to the ticket sale simulator:

1. Brokers that respond to the rules.
2. Mechanisms in place of the "Bot orders linked" slider.
3. Wrongly denied fans as a headline number.
4. A run of sales so brokers learn across events.

## What changed

- **Season.** A run is now six shows at one venue (`shows`, 1 to 8). Fan demand moves up or down by show (`swing`). The page shows one selected show at a time, with show buttons and a season table.
- **Brokers.** Six operators place manual and bot orders. After each show each operator raises its order volume if the show paid and cuts it if the show lost money. An operator that keeps losing leaves. Operators buy clean accounts under a buyer limit, and verified identities under the identity draw, when the purchase pays for itself.
- **Link rate.** The slider is gone from the page. The share of bot orders the venue can link starts at 84% for show 1 and then follows what brokers buy. The `linkrate` query setting still sets the show 1 value.
- **New rules.** Named tickets (mode 6), refundable deposit (mode 7), identity draw (mode 8) and claim budget (mode 9). The claim budget follows the September commitment market design: three claims per fan per season, four standing tiers, seats by standing, then claim strength, then lot, with no markup resale.
- **Blocked fans.** Each run reports fan seats and fan orders that the rule itself refused: a limit denial, a failed ID check or a deposit the fan could not post. The count sits under each seat map, in the results table, in the season table and in the CSV.
- **Page.** Rule specific controls appear only for the rule they affect. Labels above headings were removed.
- **Tests and README** were rewritten for the season model.

## What was checked

- Show 1 of the new engine matched the version 0.1 single sale exactly in 1,500 paired runs (modes 1 to 5, 60 seeds, five settings mixes): seat logs, receipts, admissions, denials and broker cash.
- `npm test`, `npm run build` and `npm run validate` pass.
- The page script parses. The page was not opened in a browser during this run.

## Findings at default settings

Means across 20 seeds. Bot seats are counted 30 seconds after opening.

| Rule | Bot seats, show 1 | Bot seats, show 6 | Fan seats blocked, show 6 | Admitted, show 6 |
| --- | --- | --- | --- | --- |
| Open sale | 360 | 522 | 0 | 982 |
| Batch draw | 323 | 413 | 0 | 1,011 |
| Buyer limit only | 84 | 529 | 75 | 983 |
| Batch + buyer limit | 81 | 419 | 78 | 1,012 |
| Named tickets | 360 | 5 | 45 | 1,106 |
| Refundable deposit | 360 | 407 | 239 | 967 |
| Identity draw | 48 | 423 | 45 | 1,011 |
| Claim budget | 40 | 0 | 0 | 1,116 |
| No automated buyers | 0 | 0 | 0 | 1,096 |

- The buyer limit works for one show. With accounts at $8, brokers buy about 174 accounts after show 1 and the limit stops binding. It still blocks about 75 fan seats a show. The limit holds once an account costs more than two seats can earn, about $128 on an $80 ticket.
- The identity draw fails the same way at $40 per verified identity. Tickets stay transferable in this rule, so an identity is worth buying.
- The deposit turns away the most fans (about 240 seats a show) and leaves brokers in the market.
- Named tickets and the claim budget remove broker resale, so operators leave within the season. Named tickets turn away fans who fail the ID check.
- Under the claim budget, fans with no standing get about 60 seats at show 1 against 267 in the open sale. Fans with standing fill the room first.
- In the open sale brokers grow from 360 to 522 bot seats and admissions fall from 1,106 to 982.

## Decisions made without asking

- Six shows by default, and the page opens on the last show.
- Demand swing of up to 25% between shows.
- Defaults of $8 per account, $40 per verified identity, $40 deposit and a 3% ID failure rate.
- Operators raise volume by 15% to 35% after a profitable show and cut it by 30% to 50% after a loss, with a cap at twice the starting volume.
- Contracted seats stay outside every rule.
- Standing stays fixed within a season.

## Open items

- Open the page in a browser and check the layout on a phone.
- No chart of the season yet. The season is a table.
- Operators do not plan ahead. A broker who buys accounts values them for one show only.
- Paid attendance as an attack on standing is not modeled.
- A stricter identity draw with named tickets is not a separate mode.
