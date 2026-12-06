# Rebalancing

Darwin's baskets rebalance with new money, not with a keeper trading the vault.

## With every buy

Each buy is split so that the assets furthest **below** their target weight get the money first, in proportion to how far below they are. Only what is left follows the target weights. Over time, buys pull the basket back towards its targets without selling anything.

## Sells keep the weights

A sell is pro rata: it redeems a slice of every asset in its current proportions, so it never moves the weights.

## The band

The trade-policy circuit refuses a buy that would leave an asset more than **5 percentage points** off its target, unless the buy brings it closer. A basket can drift with the market, but a buy can never make the drift worse beyond the band.

## Assets without a price

When an asset has no live price (for example a stock whose feed rests and whose pool cannot price it), the methodology circuit gives it a target of 0: new money goes to the other assets until it recovers.

## Changing the targets

The targets are the basket's methodology circuit. Its owner can propose a new one, checked on chain like a launch and pinned by its netlist hash, and it applies only **3 days** later. Holders who disagree have three days to leave.
