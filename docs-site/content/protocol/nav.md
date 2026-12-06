# Share Price & NAV

## NAV

A basket's net asset value is the value of everything its vault holds, at oracle prices:

NAV = sum over its assets of (balance × price)

`DarwinBasket.nav()` returns it in USD with 18 decimals. Prices come from `DarwinOracle`: Chainlink, or for a stock whose feed rests, its own Uniswap pool (see [Trading 24/7](/stocks/weekends)).

## Share price

Share price = NAV ÷ shares outstanding

A basket opens at 1.00 USD a share. After that the share price only moves with the assets it holds.

## Buyers never dilute holders

A buyer receives shares worth the **lower** of:

- what the assets just bought are worth at oracle prices, and
- what the buyer paid, net of the fee.

If the swaps execute below the oracle price, the buyer gets fewer shares; if above, the buyer still pays only what the assets are worth. Either way existing holders never lose to a new buyer.

## Dead shares

The first buy of every basket mints 1 USD of shares to the dead address. They can never be redeemed, so nobody can manipulate the price of the first share.

## The chart in the app

The price chart replays what one share holds today at each day's market close, ending on the live NAV. Before a basket's launch, it shows how its current composition would have moved, not trades that happened.
