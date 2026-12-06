# Glossary

**Basket**: an ERC-20 token backed by a vault of assets in set proportions.

**Breaker**: a stateful circuit, one per basket, that closes buying when the market is unhealthy and reopens only after eight healthy beats.

**Beat**: one evaluation of the breaker stored on chain, through `poke()`.

**Community basket**: a basket launched from the Studio by anyone other than Darwin.

**Drift**: how far an asset's weight is from its target, in percentage points.

**Eligible**: an asset with a live, fresh price whose pool sits near it; an ineligible asset gets a 0% target.

**Heartbeat**: the longest a Chainlink feed may go without an update.

**LATCH**: a TapeOut gate that holds one bit of state between calls.

**Methodology**: a basket's circuit that returns each asset's target weight.

**NAND**: the logic gate every TapeOut circuit is built from.

**NAV**: net asset value, the value of everything a basket holds at oracle prices.

**Netlist**: the list of a circuit's gates and wires, as stored on the TapeOut processor.

**Redeem in kind**: burning shares to receive the basket's assets themselves.

**Sequencer**: the node that orders X Layer's transactions; Chainlink publishes whether it is up.

**Session**: when a feed is expected to update; for US stocks, the US equities session.

**Spot price**: a pool's current price, the price a trade gets now.

**TapeOut**: the protocol that stores logic circuits on X Layer and evaluates them on chain.

**TWAP**: time-weighted average price of a pool over a window, which one transaction cannot move.

**xStocks**: tokenized US stocks and ETFs, issued by a third party.
