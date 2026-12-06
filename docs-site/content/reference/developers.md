# Developers

Source: [github.com/darwinmarket/darwin-xlayer](https://github.com/darwinmarket/darwin-xlayer), MIT licence.

## Repository

| Folder | Contents |
|---|---|
| `circuits/` | the TAP-02 builder and simulator, Darwin's circuits, build outputs, truth-table tests |
| `contracts/` | Foundry: DarwinOracle, DarwinGuard, DarwinBasket, DarwinRouter, DarwinStudio; `script/XLayer.sol` lists every market, feed, pool and route |
| `app/` | the web app (Next.js): baskets, trading, proof pages, studio, circuits |
| `docs-site/` | this documentation |
| `docs/` | circuits and threat model, in Markdown |

## Run the tests

```bash
# circuits (Node 22, no dependencies)
cd circuits && node src/build.ts && node --test test/*.test.ts

# contracts (Foundry), on forks of X Layer mainnet
cd contracts && forge test
```

## What is tested

| Suite | Tests |
|---|---|
| Circuits | 13 tests: every truth table in full, checked against the TAP-02 Python reference, plus an on-chain sweep of all 32,768 policy inputs on the real processor (0 mismatches) |
| Contracts | 72 tests on forks of X Layer mainnet (a Friday and a Sunday), including 3 invariants over 540 random trades |
| App | 8 Playwright tests on a local fork: buy, sell, redeem, proofs, studio launch, weekend trading |

They cover buys and sells of every basket from 10 to 10,000 USD with USDG, USDC and USD₮0; manipulated pools; sequencer outages; stale feeds; breaker trips and recovery; weekend pricing; studio launches and refusals; and processor upgrades failing closed.

## Integrate

- Read a basket: `nav()`, `totalSupply()`, `coinList()`, `balances()`, `targets()`.
- Buy and sell through `DarwinRouter.buy` and `DarwinRouter.sell`; redeem with `DarwinBasket.redeem`.
- Trades are stored on chain: `DarwinRouter.tradeCount()`, `trade(i)`, `recent(n)`, `recentOfBasket(basket, n)`, `recentOfTrader(trader, n)`.
- Is buying open: `DarwinGuard.buyOpen(basket)`; breaker state: `breakers(basket)`, `preview(basket)`.
