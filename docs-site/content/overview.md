# Overview

**One token, a whole strategy.** Darwin turns a portfolio of tokenized US stocks and crypto into a single token on X Layer. You buy it with a stablecoin in one transaction, hold one ERC-20, and sell it back in one transaction. Every rule that decides whether money moves is a public TapeOut circuit, evaluated on chain inside the trade.

Darwin is already live on Miden mainnet. **Darwin on X Layer** is its port for the X Layer TapeOut Accelerate programme, live on X Layer mainnet since 1 December 2026.

[Open the app](https://app.darwin.market/xlayer) · [Source code](https://github.com/darwinmarket/darwin-xlayer)

## The problem

Owning a theme, say US tech, means owning several assets at once. By hand, that is one swap per asset, a rebalance every time the weights drift, and no way to trade stocks when their market is closed. Index products solve this off chain with a custodian and a manager you have to trust.

## What Darwin does

- **One transaction in, one out.** The router buys or sells every asset of the basket on Uniswap v3 in the same transaction. No custodian, no team reserve, no keeper.
- **Real assets.** A basket holds the actual tokens: xStocks (tokenized US stocks), xBTC, xETH, xSOL, WOKB. Redeem your shares and you receive them.
- **Open 24/7, stocks included.** On weekdays prices come from Chainlink; when the stock feeds rest, each stock is priced by its own Uniswap pool. See [Trading 24/7](/stocks/weekends).
- **Circuits decide.** A trade-policy circuit judges every leg of every trade, a stateful breaker circuit can close buying when the market is broken, and each basket's weights are themselves a circuit. See [Why Circuits](/circuits/why).
- **Anyone can launch a strategy.** The [Studio](/studio/launch) builds a methodology circuit in your browser and launches it as a basket in one transaction. Its creator earns a third of its fees.

## Darwin's baskets

| Basket | Token | Holds |
|---|---|---|
| US Tech | `TECHdw` | 30% NVIDIA, 25% Nasdaq 100, 15% Apple, 15% Alphabet, 15% Tesla |
| US Core | `COREdw` | 60% S&P 500, 40% Nasdaq 100 |
| Frontier | `FRONTdw` | 40% SpaceX, 30% Tesla, 30% NVIDIA |
| Crypto Equities | `CRYPTOEQdw` | 35% Circle, 35% MicroStrategy, 30% Bitcoin |
| OKX Ecosystem | `OKXdw` | 50% OKB, 25% Bitcoin, 25% Ether |

More in [Baskets](/protocol/baskets). Baskets launched by others appear under [Community Baskets](/studio/community).

## The parts

| Contract | Role |
|---|---|
| `DarwinRouter` | Buys and sells whole baskets on Uniswap v3, takes the fee, records every trade on chain |
| `DarwinBasket` | The vault: holds the assets, mints and burns the shares (one ERC-20 per basket) |
| `DarwinOracle` | Prices every asset: Chainlink, or a stock's own pool while its feed rests |
| `DarwinGuard` | Calls the TapeOut circuits: trade policy, breaker, methodologies |
| `DarwinStudio` | Launches new baskets with their methodology circuit |
| TapeOut processor | Darwin's own processor on X Layer, which stores and evaluates the circuits |

Addresses: [Deployed Contracts](/reference/contracts).

## Status

Built during a hackathon and not audited by a third party. Do not put in more than you can afford to lose. See [Risks](/security/risks).
