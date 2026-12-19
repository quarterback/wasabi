# Wasabi | Ticket Window

[Research archive](research/README.md) · [Papers and reporting](research/sources.md) · [Simulation results](research/data/summary.csv)

Replay six concerts at a 1,200-seat venue. Start with the same crowd at two ticket windows. At one, sell tickets in order of arrival. At the other, change the rules. Track who buys the tickets, who pays a markup and who gets through the door.

## What happens by the sixth show

In [20 simulated seasons](research/data/README.md), a four-ticket limit per payment method cut bot purchases by an average of about 198 seats at the first show. By the sixth show, brokers had adapted. Bots bought as many seats on average as they did without the limit. The venue still rejected about 27 fan orders on average at that show.

Run the same test with brokers locked into their original tactics and the limit still keeps about 202 seats away from bots at the sixth show. Compare `limit` and `fixedLimit` in the [results](research/data/summary.csv).

Open the [Sale lab](http://localhost:5173/lab) after starting Wasabi to test defenses before checkout. Follow an order, inspect a denial and compare paid seats with admission. See the [experiment guide and API](docs/sale-lab.md).

## Run locally

Use Node.js 20 or later. There are no package dependencies, API keys or live ticketing connections.

```sh
git clone https://github.com/quarterback/wasabi.git
cd wasabi
npm start
```

Open [localhost:5173](http://localhost:5173). Set PORT to change the port.

## First experiment

1. Choose **Buyer limit only** and select **Show 1**. The limit removes most bot seats. Select **Show 6**. With a new account at $8, brokers have bought their way around the limit and hold more seats than at show 1.
2. Raise **Cost of a new account** until brokers stop buying accounts. The season table shows the share of bot orders the venue can still link at each show.
3. Raise **Fans misgrouped** and watch **Fans blocked**. Fan seats barely move, because other fans take the seats, so the blocked count is the only place that cost appears.
4. Compare **Named tickets**, **Refundable deposit**, **Identity draw** and **Claim budget**. Read each one on three numbers: bot seats at the last show, fan seats blocked and people admitted.
5. Turn off **Brokers change tactics** to see what each rule appears to do when brokers stand still.

## Rules

| Mode | Rule | What it changes |
| --- | --- | --- |
| 1 | Batch draw | Shuffles all requests received within ten seconds |
| 2 | Batch + buyer limit | Batch draw with four seats per account |
| 3 | No automated buyers | Removes bot orders as a control |
| 4 | Open sale | Same rules on both sides to check the baseline |
| 5 | Buyer limit only | Arrival order with four seats per account |
| 6 | Named tickets | Ties each seat to its buyer; unwanted seats return to the venue at face value |
| 7 | Refundable deposit | Adds a deposit to each seat, returned when the ticket is scanned |
| 8 | Identity draw | Batch draw with one entry per verified identity per show |
| 9 | Claim budget | Three priority claims per fan per season; seats go by attendance standing, then claim, then lot |

## How brokers respond

Six operators place manual orders and bot orders. After each show an operator that made money places more orders, up to twice its starting volume. One that lost money places fewer and leaves the market if losses continue. Under a buyer limit an operator buys one clean account per blocked order when two seats earn more than an account costs. Under the identity draw it buys verified identities when the chance of winning covers the price. Under named tickets and the claim budget brokers cannot resell at a markup, so they shrink and leave.

The share of bot orders the venue can link is a result. It starts at 84% for show 1 and then follows what brokers buy.

## Source

- [worker/index.js](worker/index.js) contains the deterministic simulation, the HTTP handler and the browser interface. GET /run returns the selected show for both runs plus one summary row per show. The root path serves the app.
- [preview.mjs](preview.mjs) runs the worker locally using Node HTTP.
- [test.mjs](test.mjs) checks repeated runs, seat allocation, admission records, receipts, resale caps, the control rules and the broker responses.
- [docs/aar](docs/aar) holds the after action record for each run of work.

```sh
npm test
npm run build
npm run validate
```

Query settings: `seed`, `event`, `mode`, `show`, `shows` (1 to 8), `pressure`, `demand`, `swing`, `acct`, `ident`, `idfail`, `deposit`, `falsegroup`, `linkrate` (show 1 only), `cut`, `cap`, `direct`, `adapt`.

The test prints, for each rule across 20 seeds, bot seats at 30 seconds for show 1 and the last show, fan seats blocked at the last show and people admitted at the last show. Show 1 of any season under modes 1 to 5 reproduces the single sale from version 0.1. The build produces a standalone ES module at `dist/server/index.js` with a default fetch handler. Hosting configuration is separate.

## Interpretation

All events, buyers, prices and behavior are synthetic. The model represents automated demand through simulated order volume and timing. It does not interact with ticket vendors.

Limits of this version:

- Operators follow a simple rule: do more of what paid and less of what lost. They do not plan ahead across the season.
- The 48 contracted seats sit outside every rule and can always be resold.
- Standing under the claim budget is carried in from past seasons and stays fixed during a run. Paying people to attend in order to build standing is left out.
- The identity draw leaves tickets transferable. Combine it with named tickets in your reading if you want the stricter version.
- Fan behavior after a denial is simple. A blocked fan can still buy a resale seat where the rule allows resale.
- Account, identity and deposit prices are settings. The season table shows the price at which each rule starts to hold.
