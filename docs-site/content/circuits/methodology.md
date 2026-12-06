# Methodologies

Each basket's target weights are a circuit of their own: its methodology.

## Shape

| | Bits | Meaning |
|---|---|---|
| Input | 3 | the asset's index in the basket (up to 8 assets) |
| Input | 1 | whether the asset is eligible |
| Output | 7 | the asset's target weight, in percent |
| Output | 4 | the basket's band |

An asset is **eligible** when it has a live price (Chainlink in session, or its pool while its feed rests) that is fresh, with its pool close to it. An ineligible asset gets 0%, so new money goes to the others until it recovers.

The basket reads its targets from its circuit on every trade. Darwin's own methodologies are 61 to 146 gates.

## Checked on chain

Whenever a methodology is launched or proposed, the guard **evaluates the new circuit on all 16 inputs** and refuses it unless:

- the basket's assets get weights summing to exactly 100% when eligible;
- every asset gets 0% when ineligible;
- indexes beyond the basket's assets get nothing;
- it has one band;
- it is NAND gates only, at most 400 gates.

Its netlist hash is pinned when it is launched or proposed, so a different circuit can never take its place.

## Changing a methodology

The basket's owner calls `proposeMethodology(id, hash)`. The proposal is checked like a launch and becomes applicable **3 days** later, in public, through `applyMethodology()`. Holders who disagree have three days to leave.

## Build your own

The [Studio](/studio/launch) builds a methodology from the weights you choose, in your browser, with the same code Darwin uses for its own baskets, and shows its gates and truth table before you launch.
