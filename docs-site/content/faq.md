# FAQ

## Do I need to trust Darwin with my money?

No. Your assets sit in the basket contract, which only releases them when you burn shares. There is no admin key over funds and no pause on exits. Redeeming in kind works even if every other part is down.

## Can I trade stock baskets on weekends?

Yes. When the Chainlink stock feeds rest, each stock is priced by its own Uniswap pool under strict conditions. See [Trading 24/7](/stocks/weekends).

## What do I pay with?

USDG, USDC or USD₮0 on X Layer, plus a little OKB for gas.

## How much does it cost?

0.30% per buy and per sell, plus the Uniswap pools' fees and price impact. Redeeming in kind is free. See [Fees](/protocol/fees).

## Why was my buy refused?

The most common reasons: the breaker is tripped, a stock the basket holds has no live price, a leg would have executed too far from the oracle price, or the first buy of a new basket was under 5 USD. Your stablecoin never leaves your wallet when a buy is refused. See [Buying](/protocol/buy).

## Why is the share price below 1 USD?

Every basket opens at 1.00 USD a share. After that its price follows the assets it holds: if they went down since launch, so did the share.

## What is TapeOut doing here?

TapeOut stores logic circuits on X Layer and evaluates them on chain. Darwin's trade rules, its breaker and each basket's weights are circuits, called inside every trade. See [Why Circuits](/circuits/why).

## Can I create my own basket?

Yes, from the [Studio](/studio/launch), for about 0.0063 OKB. You earn a third of its fees.

## Where do community baskets appear?

In the Community section of the home page and on the Community page, never mixed with Darwin's own baskets. See [Community Baskets](/studio/community).

## Is it audited?

Not by a third party. It was built during a hackathon and reviewed internally. See [Risks](/security/risks).
