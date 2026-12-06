# How a Trade Works

## A buy, in one transaction

1. **Pay.** The router takes your stablecoin. USD₮0 and USDC are first converted to USDG on 0.01% Uniswap pools.
2. **Fee.** 0.30% is taken. On a community basket a third goes to its creator; the rest goes to Darwin's treasury.
3. **Is buying open?** The guard reads the basket's breaker live. If the market is unhealthy, the buy reverts.
4. **Split.** The money is split over the basket's assets, the assets furthest below their target weight first. The targets come from the basket's methodology circuit.
5. **Swap.** Each asset is bought along its Uniswap v3 route: directly against USDG, or through USDC (Nasdaq 100, Tesla, Apple), xBTC (Circle, MicroStrategy) or the S&P 500 token (Alphabet). The assets land in the basket.
6. **Judge.** The trade-policy circuit judges every leg with its real execution price, the price's age, the sequencer, the market session, where the price came from and the basket's weights after the trade. One refused leg reverts everything.
7. **Mint.** Your shares are minted at the lower of what the assets bought are worth at oracle prices and what you paid. Existing holders can never lose to a buyer.

## A sell

Your shares are redeemed in kind to the router, every asset is sold along its route and judged the same way, the fee is taken, and you receive USDG, USDC or USD₮0. Drift never holds a sale back, and selling stays open when buying is closed.

## Redeem in kind

You burn shares and receive your share of each asset directly. No oracle, no circuit, no router: it works even if everything else is down.

## What the circuits see

| Circuit | Called | Decides |
|---|---|---|
| Trade policy | once per leg of every buy and sell | allow or refuse, and how severe a refusal is |
| Breaker | read on every buy; stored by anyone through `poke()` | whether the basket accepts buys |
| Methodology | on every buy and sell | each asset’s target weight |

Every leg's inputs and verdict are emitted on chain, so any trade can be replayed. See [Verify a Trade](/circuits/verify).

## Gas

A three-asset buy makes three policy calls, three methodology calls and one breaker read: about 1.5 million gas for the circuits. A US Tech buy (five stocks) uses about 10 million gas in total, around 0.0002 OKB.
