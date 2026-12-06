# xStocks on X Layer

xStocks are tokenized US stocks and ETFs: each token tracks one share of the underlying, issued and backed by a third party. On X Layer they trade on Uniswap v3 pools around the clock, and Chainlink publishes a price feed for each one during the US equities session.

Darwin holds the wrapped versions (`wNVDAx`, `wSPYx`…), which are the ones paired in X Layer's Uniswap pools.

## The stocks Darwin lists

| Asset | Token | Uniswap pool |
|---|---|---|
| NVIDIA | `wNVDAx` | against USDG |
| S&P 500 ETF | `wSPYx` | against USDG |
| Nasdaq 100 ETF | `wQQQx` | against USDC |
| Tesla | `wTSLAx` | against USDC |
| SpaceX | `wSPCXx` | against USDG |
| Apple | `wAAPLx` | against USDC |
| Alphabet | `wGOOGLx` | against the S&P 500 token |
| Circle | `wCRCLx` | against xBTC |
| MicroStrategy | `wMSTRx` | against xBTC |

Addresses, pools and feeds: [Assets, Pools & Feeds](/reference/assets).

## How Darwin prices a stock

- **During the US session**, by its Chainlink feed.
- **When the feed rests** (weekends, holidays, the first hour of Monday), by its own Uniswap pool, under strict conditions. See [Trading 24/7](/stocks/weekends).
- **If neither is trustworthy**, the stock has no price: it receives no new money, and a basket holding it takes no buy until it has one. Selling the stock is refused too, but redeeming in kind always works.

## What Darwin does not check

Darwin does not verify the backing of the xStocks themselves: no reserve feed exists for them on X Layer. A tokenized stock is only as good as its issuer and custodian. See [Risks](/security/risks).
