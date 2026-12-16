# Wasabi | Ticket Window

Replay a 1,200-seat concert sale twice with the same crowd. See who gets seats in the first 30 seconds, who pays a markup and who gets through the door.

## Run locally

Use Node.js 20 or later. There are no package dependencies, API keys or live ticketing connections.

```sh
git clone https://github.com/quarterback/wasabi.git
cd wasabi
npm start
```

Open [localhost:5173](http://localhost:5173). Set PORT to change the port.

## First experiment

1. Choose **No automated buyers**. Compare broker holdings at 30 seconds. Contract allocations and manual orders still count.
2. Select **Batch draw only**, then **Buyer limit only**. Keep the seed constant. The first rule changes timing. The second limits purchases across accounts the model associates with the same buyer.
3. Adjust **Bot orders linked** and **Fans misgrouped**. Check fan orders denied by the limit alongside seats gained. A rejected request might have failed anyway if the venue was full.
4. Select **Doors** to compare admissions. Inspect any seat to follow its transaction history. Save the results as CSV or copy a replay link.

## Source

- [worker/index.js](worker/index.js) contains the deterministic simulation, the HTTP handler and the browser interface. GET /run returns the paired results. The root path serves the app.
- [preview.mjs](preview.mjs) runs the worker locally using Node HTTP.
- [test.mjs](test.mjs) checks repeated runs, seat allocation, admission records, receipts, resale caps and the no-automation control.

```sh
npm test
npm run build
npm run validate
```

The test prints the policy number, mean, minimum and maximum change in fan-held seats at 30 seconds, and mean fan orders denied by the limit across 100 seeds. Policies 1–5 are batch draw, batch with limit, no automated buyers, unchanged open sale and buyer limit only. The build produces a standalone ES module at `dist/server/index.js` with a default fetch handler. Hosting configuration is separate.

## Interpretation

All events, buyers, prices and behavior are synthetic. The model represents automated demand through simulated order volume and timing. It does not interact with ticket vendors. Broker demand stays fixed when resale terms change. This version models a single event, so it cannot estimate how operators adapt over a tour. Results depend on the assumed account links and fan behavior.
