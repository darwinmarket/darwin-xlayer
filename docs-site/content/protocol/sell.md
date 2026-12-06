# Selling & Redeeming

## Sell

`DarwinRouter.sell(basket, shares, payToken, minOut, deadline, to)`

1. The router takes your shares and redeems them in kind.
2. Every asset is sold on Uniswap along its route.
3. Each leg is judged by the trade-policy circuit: within 3% of the oracle price (2% for a stock priced by its pool), oracle within its heartbeat plus a grace period, sequencer up, market open. Drift never holds a sale back.
4. The 0.30% fee is taken and you receive USDG, USDC or USD₮0.

Selling stays open when the breaker is tripped: a tripped basket is **sell-only**.

## Redeem in kind

`DarwinBasket.redeem(shares, to)`

Burns your shares and sends you your share of every asset the basket holds. No oracle, no circuit, no router, no fee. It works when a feed is dead, when the sequencer has just restarted, when a stock market is closed and when buying is closed. It is the exit that does not depend on anything but the basket contract.

You then hold the assets themselves (xStocks, xBTC, xETH, WOKB…) and can keep them or sell them anywhere.

## A sell versus a redeem

| | Sell | Redeem in kind |
|---|---|---|
| You receive | one stablecoin | every asset of the basket |
| Fee | 0.30% | none |
| Needs prices and circuits | yes | no |
| Open when buying is closed | yes | yes |
| Open when an asset has no price | no, if that asset cannot be sold | yes |
