# Reading file

Reviewed Dec. 16, 2026. The links below point to publishers, government records and author-hosted papers. [Selected figures](data/published.csv) include the population and limits for each number. No external dataset was used to fit this version of Wasabi.

## The story that started the project

**Karm Sumal, Sports Page BC, Dec. 14, 2026.** [Who is Charm City? Meet the Multimillion-Dollar Atlanta Ticket Brokerage Reportedly Buying Up Whitecaps MLS Cup Tickets](https://www.sportspagebc.ca/news/vancouver-whitecaps-mls-cuo-final-tickets-scalpers-charm-city). The article described commercial resale inventory ahead of a Vancouver match. It explicitly left the acquisition route and the current ownership of the business unresolved. A listing shows an asking price. It cannot show whether someone paid it, how the seller obtained the seat or who attended. Preserve those distinctions when introducing the project. The date comes from the original article copy.

## Evidence on buying and resale

**U.S. Federal Trade Commission, January 2021.** [FTC Brings First-Ever Cases Under the BOTS Act](https://www.ftc.gov/news-events/news/press-releases/2021/01/ftc-brings-first-ever-cases-under-bots-act). The agency alleged three brokers purchased more than 150,000 tickets across events. The agency describes multiple accounts and payment methods. This motivates testing whether a purchase limit still works when a buyer controls several accounts. The allegations concern different events and businesses from the Vancouver story.

**Phillip Leslie and Alan Sorensen, 2014.** [Resale and Rent-Seeking: An Application to Ticket Markets](https://doi.org/10.1093/restud/rdt033), *Review of Economic Studies* 81(1), 266–300. [Full paper](https://users.ssc.wisc.edu/~atsorensen/papers/resale.pdf). See the abstract, data section and Table 1. The authors link primary concert sales with resale data. Their model estimates gains when seats change hands and costs when people compete to acquire them. Wasabi counts fan purchases, broker profit and scans separately. These counts cannot reproduce the paper's welfare estimates.

**U.S. Government Accountability Office, 2018.** [Event Ticket Sales: Market Characteristics and Consumer Protection Issues](https://www.gao.gov/products/gao-18-347), GAO-18-347. See “What GAO Found.” GAO distinguishes fees in primary and resale markets and warns that its sample cannot establish nationwide rates. Its total consumer fees differ from the seller commission in Wasabi.

**Yijing Liu et al., 2024.** [Tickets or Privacy? Understand the Ecosystem of Chinese Ticket Grabbing Apps](https://www.usenix.org/conference/usenixsecurity24/presentation/liu-yijing), USENIX Security. [Full paper](https://www.usenix.org/system/files/usenixsecurity24-liu-yijing.pdf). The researchers studied apps that buy on behalf of customers. Automation can serve a fan. Wasabi currently groups automated buyers with commercial brokers. A future experiment should vary the buyer's intent independently of the software they use.

## Where the defense ideas came from

| Reading | Idea tested in Wasabi | Limit on the comparison |
|---|---|---|
| Eric Budish, Peter Cramton and John Shim, 2015. [The High-Frequency Trading Arms Race: Frequent Batch Auctions as a Market Design Response](https://doi.org/10.1093/qje/qjv027). [Full paper](https://www.econ.umd.edu/sites/www.econ.umd.edu/files/pubs/budish-cramton-shim-hft-frequent-batch-auctions.pdf) | [Opening](../worker/opening.js) groups requests in ten-second windows to reduce the value of arriving first. | The paper studies financial exchanges. Wasabi draws a random order at fixed prices. Ten seconds is a design choice. |
| Bryan Hooi et al., KDD 2016. [FRAUDAR: Bounding Graph Fraud in the Face of Camouflage](https://www.cs.cmu.edu/~christos/PUBLICATIONS/kdd16-fraudar.pdf) | [Gate](../worker/gate.js) counts accounts that share devices and payment tokens. | FRAUDAR looks for dense connections in graphs. Wasabi uses counts and does not implement that algorithm. Families can also share a card. |
| [Enhancing Real-Time Scalper Bot Detection in Ticketing Systems Through Transactional Behavior Analysis](https://doi.org/10.1109/ICISESSC68634.2026.11542654), IEEE, 2026. [Publisher record](https://ieeexplore.ieee.org/abstract/document/11542654) | The ScalpWatch abstract motivates looking at a transaction as it unfolds. Wasabi combines session duration and selection changes with shared account signals. | Abstract only. No model weights, accuracy figures or thresholds were taken from the study. |
| OWASP, [Bot Management and Anti-Automation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Bot_Management_and_Anti-Automation_Cheat_Sheet.html) | [Reservation handling](../worker/opening.js) releases inventory when a hold expires. | Practitioner guidance. Wasabi's 20- and 60-second windows are experimental choices. |

## Evidence still needed

A venue could compare anonymized hold durations, releases, failed payments, completed sales, transfers and scans for the same seats. Ask for the denominator of each rate and how staff confirmed any label of automation. Include appealed decisions and successful appeals. Without that evidence the simulation can reveal which assumptions drive a result, but cannot establish a vendor's detection accuracy or the number of seats a real venue would recover.
