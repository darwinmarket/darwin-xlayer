# Baskets

A basket is an ERC-20 token backed by the assets its vault holds. Each share is a slice of every asset, in the basket's proportions.

## Darwin's baskets

| Basket | Token | Holds | Market |
|---|---|---|---|
| US Tech | `TECHdw` | 30% NVIDIA, 25% Nasdaq 100, 15% Apple, 15% Alphabet, 15% Tesla | xStocks, 24/7 |
| US Core | `COREdw` | 60% S&P 500, 40% Nasdaq 100 | xStocks, 24/7 |
| Frontier | `FRONTdw` | 40% SpaceX, 30% Tesla, 30% NVIDIA | xStocks, 24/7 |
| Crypto Equities | `CRYPTOEQdw` | 35% Circle, 35% MicroStrategy, 30% Bitcoin | xStocks and crypto, 24/7 |
| OKX Ecosystem | `OKXdw` | 50% OKB, 25% Bitcoin, 25% Ether | crypto, 24/7 |

The stocks are xStocks, tokenized US stocks and ETFs issued on X Layer (see [xStocks on X Layer](/stocks/xstocks)). Bitcoin, Ether and OKB are held as xBTC, xETH and WOKB.

The deployment also launched three baskets that the app does not show (All Weather, Blue Chip, Balanced). Their contracts exist on chain but they are empty.

## What a basket is made of

- **A vault.** The `DarwinBasket` contract holds the assets. Nobody can move them out except by burning shares: no admin, no manager, no withdrawal key.
- **A share token.** Minted by the router when you buy, burned when you sell or redeem.
- **A methodology circuit.** A TapeOut circuit that returns each asset's target weight, and 0 for an asset that has no live price. See [Methodologies](/circuits/methodology).
- **A breaker state.** One per basket, stored by the guard. See [Market-Risk Breaker](/circuits/breaker).
- **A creator and an owner.** The creator receives a third of the basket's fees (for Darwin's baskets, Darwin itself). The owner may propose a new methodology, which applies only 3 days later.

## Limits

- Up to 8 assets per basket.
- Only assets listed in `DarwinOracle` (each with a Chainlink feed and a Uniswap route) can be held. See [Assets, Pools & Feeds](/reference/assets).
- The router only trades baskets launched by Darwin's Studio. A contract posing as a basket is refused.
