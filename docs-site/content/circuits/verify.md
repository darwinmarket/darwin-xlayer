# Verify a Trade

Every buy and sell has a proof page in the app: `app.darwin.market/xlayer/tx/` followed by the transaction hash. The app links to it after each trade, and from your Portfolio.

## What it shows

- The basket, the shares, the block, the time and the gas used.
- The circuit that judged the trade: the processor, the circuit's id (an NFT), its size and its netlist hash.
- **Every leg**: what was swapped, at what price, and each input given to the circuit in plain words (price deviation, oracle age, sequencer, buy or sell, drift, direction, session, price source), with the verdict.

## Re-run twice

For each leg, the page takes the inputs the router emitted on chain and runs them through the trade-policy circuit **twice**:

1. **In your browser**, on the netlist read from the processor.
2. **On chain**, with `processor.eval()`.

Both must agree with the verdict the router emitted. If they do, the page says so: "All N legs verified".

## Why it matters

You do not have to trust the app or Darwin to know why a trade went through: the rule is a public circuit, its inputs are on chain, and anyone can evaluate it again.
