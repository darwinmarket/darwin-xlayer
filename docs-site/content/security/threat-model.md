# Threat Model

What Darwin on X Layer protects, against whom, and what it does not cover.

## Assets protected

- The assets inside each basket, held by the basket contract.
- The buyer's stablecoins during a trade, held by the router for one transaction.
- The fairness of the share price for existing holders.

## Who can do what

| Party | Can | Cannot |
|---|---|---|
| Basket owner | propose a new methodology, applied after 3 days | move assets, mint shares, pause exits, change the fee |
| Treasury | receive fees | anything else |
| Router | mint shares after handing the assets in | redeem other people's shares |
| TapeOut processor | evaluate circuits | change a circuit Darwin pinned without every call failing |
| Chainlink | price assets (stocks: in session) | price a buy more than 2% away from the pool, which the circuit refuses |
| xStocks pools | price a stock while its feed rests | move its TWAP more than 10% from the last Chainlink price, or its spot more than 1% from its TWAP (the stock then has no price) |
| Anyone | buy, sell, redeem in kind, beat a breaker, launch a strategy | reopen a tripped breaker faster than 8 healthy beats over 1 h 45 min |

There is no admin key over funds, no pause on exits and no upgradeable Darwin contract.

## Attacks and answers

| Attack | Answer |
|---|---|
| Sandwich or manipulate a pool before a buy | each leg's real execution price must be within 2% of the oracle (3% for sells), judged by the circuit; each swap's minimum output is set from the oracle too |
| Flash-loan a pool to trip a breaker | the breaker reads 30-minute TWAPs, never the spot price; a pool without history is never judged |
| Buy shares at a stale or wrong price | new shares are worth the lower of the oracle value bought and the value paid; buys need a fresh feed |
| Inflate the share price of a new basket | the first buy must bring 5 USD and locks 1 USD of shares at the dead address forever |
| TapeOut upgrades its processor | the guard pins the processor's implementation and fails closed |
| A different circuit under the same id | netlist hashes pinned at deployment and on every methodology proposal |
| A creator changes the rules on holders | 3-day timelock, visible on chain; holders can leave in the meantime |
| A creator launches a broken methodology | the studio evaluates the new circuit on chain before accepting it |
| X Layer sequencer outage | no buy while it is down or within an hour of a restart |
| A wrapped asset loses its backing | xBTC/BTC below 0.995 trips the breaker |
| A dead feed traps holders | redeeming in kind needs no oracle, no circuit and no router |
| The US stock market is closed | stocks are priced by their pools under strict conditions; otherwise they take no money, and redeeming in kind stays open |
| Push a stock pool on a weekend | priced only within 1% of the 1-hour TWAP; a push inside the band costs more than it gains (measured); pool-priced legs held to 1.5% / 2% |
| A contract posing as a basket | the router only trades baskets launched by its studio |
| Drain the studio's transistors | a fee per gate, paid to the treasury |

Each answer has a test on a fork of X Layer mainnet; see [Developers](/reference/developers).

## Reviews

Before mainnet, three independent reviews ran on 23 November 2026: the contracts (security, and every mainnet address, decimal and pool checked on chain), the circuits (evaluated on the real TapeOut processor and against the TAP-02 reference, 0 mismatches) and the app (transactions, RPC limits, phishing). No critical issue was found; every medium and low finding was fixed and has a regression test.

These were internal reviews, not a third-party audit.
