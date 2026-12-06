# Buying

`DarwinRouter.buy(basket, payToken, amountIn, minShares, deadline, to)`

## Step by step

1. **Pay token.** USDG, USDC or USD₮0. USDC and USD₮0 are converted to USDG on their 0.01% pools first, and that conversion is a judged leg like the others.
2. **Fee.** 0.30% of the amount (see [Fees](/protocol/fees)).
3. **Breaker.** `DarwinGuard.buyOpen(basket)` must be true: the stored breaker is not tripped and the current market would not trip it.
4. **Closed holding.** If the basket holds a stock that currently has no live price, nobody can buy: its value would be stale, and a buyer could take the reopening gap from the holders.
5. **Allocation.** The money goes first to the assets furthest below their target after the trade, in proportion to how far below they are; what is left follows the targets. An allocation under 1 cent goes to the largest leg.
6. **Swaps.** Each asset is bought on Uniswap v3 along its route, with a minimum output computed from the oracle price.
7. **Policy.** Each leg is judged by the [trade-policy circuit](/circuits/policy): within 2% of the oracle price (1.5% for a stock priced by its pool), fresh price, sequencer up, market open, and the asset not pushed more than 5 points off its target unless the buy brings it closer.
8. **Shares.** You receive shares worth the lower of what the assets are worth at oracle prices and what you paid, net of the fee.

## The first buy of a basket

A new basket has no shares. Its first buy must bring at least **5 USD**. It locks 1 USD of shares at the dead address forever, so the share price can never be inflated, and opens the basket at **1.00 USD a share**.

## Slippage and deadline

`minShares` protects you against a price move between the quote and the transaction; the app sets it from an on-chain simulation. `deadline` makes a transaction stuck in the mempool expire.

## When a buy is refused

| Reason | What it means |
|---|---|
| `BuyingClosed` | The breaker is tripped, or the market is unhealthy right now |
| A stock without a price | The basket holds a stock whose feed is frozen and whose pool cannot price it |
| Policy refusal | A leg executed too far from the oracle price (thin liquidity, or a manipulated pool) |
| `FirstBuyTooSmall` | The first buy of a basket must bring at least 5 USD |
| `Slippage` | You would receive fewer shares than your minimum |

In every case the whole transaction reverts and you keep your stablecoin.
