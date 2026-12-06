# Fees

## Trading fee

**0.30%** on every buy and every sell, taken in USDG.

| Basket | To its creator | To Darwin's treasury |
|---|---|---|
| Darwin's baskets | none | 100% |
| Community baskets | one third | two thirds |

Redeeming in kind has no fee.

## Swap costs

On top of the fee, each leg pays its Uniswap pool's fee (0.05% for most assets, 0.01% for stablecoin conversions) and its price impact. Measured on a fork of X Layer mainnet, a buyer receives this value per 100 USD paid, fee included:

| Basket | 25 USD | 500 USD | 5,000 USD |
|---|---|---|---|
| US Tech | 99.68 | 99.67 | 99.62 |
| US Core | 99.57 | 99.57 | 99.56 |
| Frontier | 99.65 | 99.65 | 99.57 |
| Crypto Equities | 99.72 | 99.69 | 99.02 |

A full round trip (buy then sell, 100 USD) keeps about 99.3 USD.

## Launch fee

Launching a basket from the Studio costs the TapeOut processor's tape-out fee plus **0.00005 OKB per gate** of the methodology circuit, paid in OKB. For a typical 100-gate methodology that is about **0.0063 OKB**.

## Gas

X Layer gas is cheap: a buy of a five-stock basket uses about 10 million gas, around 0.0002 OKB.
