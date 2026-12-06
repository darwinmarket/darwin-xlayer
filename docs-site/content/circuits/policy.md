# Trade Policy

A combinational circuit called once per leg of every buy and sell. 15 inputs, 3 outputs, 147 gates.

## Inputs

| Bits | Input | Measured by |
|---|---|---|
| 0–3 | `dev`: execution price versus the asset's price, in 0.25% steps (saturates at 15) | the router, from the real swap's amounts |
| 4–5 | `age`: 0 under 1 h, 1 within heartbeat, 2 within heartbeat + 1 h, 3 older (for a pool price: its last move) | `DarwinOracle.ageClass` |
| 6 | `seqUp`: X Layer's sequencer up for more than an hour | Chainlink's sequencer uptime feed |
| 7 | `isBuy` | the router |
| 8–11 | `drift`: weight after the trade versus target, in percentage points | the router |
| 12 | `better`: the trade does not move the asset away from its target | the router |
| 13 | `open`: the asset's Chainlink feed is in session | `DarwinOracle.sessionOpen` |
| 14 | `pool`: a stock priced by its own pool while its feed is frozen | `DarwinOracle.poolPriced` |

## Outputs

`allow`, and a 2-bit severity:

| Severity | Meaning |
|---|---|
| 0 | clean |
| 1 | allowed, with a warning |
| 2 | refused |
| 3 | refused because the market itself is broken |

## Rules

- **Buys:** within 2% of the oracle price, oracle within its heartbeat, sequencer up, market open, and the asset may not end more than 5 points off its target unless the buy brings it closer.
- **Sells:** within 3%, oracle within heartbeat plus grace (a seller must be able to leave when a feed is late), sequencer up, market open. Drift never holds a sale back.
- **A stock priced by its pool** trades, held to 1.5% on a buy and 2% on a sell: its price comes from the very market it trades on.
- **A stock outside its session without a pool price** is refused as closed (severity 2), not broken (3).

## On chain

Every leg's packed inputs and the verdict are emitted in the trade's events, which is what the [proof page](/circuits/verify) replays.
