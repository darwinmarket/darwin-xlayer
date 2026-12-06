# Market-Risk Breaker

A stateful circuit, one state per basket: 5 inputs, 4 LATCH gates, 57 gates. It decides whether a basket accepts buys.

## The five facts

| Bit | Fact |
|---|---|
| 0 | **Feeds alive**: the quote's feed under an hour old, every crypto feed within heartbeat + grace (a stock's resting feed is not an incident) |
| 1 | **Sequencer up**: X Layer's sequencer is up and past its grace period |
| 2 | **Quote on peg**: USDG within 1% of 1 USD |
| 3 | **Pools on oracle**: no pool more than 10% from its oracle, by time-weighted average (never the spot price) |
| 4 | **Reserves backed**: every wrapped asset backed (xBTC/BTC at least 0.995) |

## State

`tripped` and a 3-bit counter.

- One unhealthy beat trips the basket and clears the counter.
- While tripped, each healthy beat counts; the **eighth healthy beat in a row reopens it**.
- A healthy beat counts at most once every 15 minutes, so reopening takes at least 1 h 45 min of a healthy market.
- Nobody can reset it by hand, Darwin included.

Tripped means **sell-only**: buying is closed; selling and redeeming in kind stay open.

## Read on every buy, stored by anyone

A smart contract only runs when a transaction calls it, so the breaker works in two ways:

- **On every buy**, the router asks `DarwinGuard.buyOpen(basket)`. It is a read: it runs the five facts through the circuit at that instant, without storing anything. If the stored state is tripped, or if this beat would trip it, the buy reverts. No buy ever goes through on an unhealthy market.
- **`DarwinGuard.poke(basket)`** stores a beat: the circuit's new state is written on chain and a `Beat` event is emitted. This is what gives the breaker its memory: once tripped by a stored beat, the basket stays sell-only until eight healthy beats have been stored.

Anyone may call `poke()`. The caller decides nothing: the circuit reads the facts from the chain itself. Calling it on a healthy market cannot close a basket, and spamming it cannot reopen one faster, since a healthy beat counts once per 15 minutes.

## See it

The app's [Circuits page](https://app.darwin.market/xlayer/circuits) shows every basket's stored state, a live preview of the five facts, and a button to poke a basket.
