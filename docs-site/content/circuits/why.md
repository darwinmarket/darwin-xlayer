# Why Circuits

Darwin runs on X Layer as part of the TapeOut programme. TapeOut lets a contract store a logic circuit (NAND gates, plus LATCH gates for state) on chain and evaluate it in any transaction.

In Darwin, **every rule that decides whether money moves is a circuit**. Solidity measures the market (prices, ages, drifts, sessions) and packs those facts into bits; the circuit decides. None of the circuits repeats a check Solidity already made.

## The three circuits

| Circuit | Decides | Size |
|---|---|---|
| [Trade policy](/circuits/policy) | whether each leg of a trade goes through, and how severe a refusal is | 15 inputs, 147 gates |
| [Market-risk breaker](/circuits/breaker) | whether a basket accepts buys; stateful | 4 LATCH, 57 gates |
| [Methodology](/circuits/methodology), one per basket | each asset's target weight and the basket's band | 61 to 146 gates |

## How a contract calls a circuit

```solidity
bytes memory out = processor.eval(circuitId, packedInputs);                 // combinational
(bytes memory next, bytes memory out) = processor.step(id, state, inputs);  // with LATCH state
```

Both are view calls inside the trade's own transaction. Inputs and outputs are bit vectors packed least significant bit first.

## Pinned and fail-closed

- Each circuit's netlist hash and shape are checked when Darwin is deployed.
- TapeOut processors are upgradeable. Before every call, `DarwinGuard` checks that the processor's implementation is still the one it was deployed against. If TapeOut upgrades, Darwin stops instead of trusting new code.
- Every call has a bounded gas budget and an answer size limit.

## Checked three ways

1. Every circuit's full truth table against a reference model.
2. Darwin's simulator against the official TAP-02 Python reference.
3. The taped-out trade-policy circuit on the real processor on X Layer, on all 32,768 inputs: 0 mismatches.

## See them live

The app's [Circuits page](https://app.darwin.market/xlayer/circuits) reads every circuit from the processor, shows its gates and re-evaluates it in your browser and on chain.
