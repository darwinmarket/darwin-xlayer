# Trading 24/7

Every Darwin basket trades 24/7, stock baskets included.

## Why stock feeds stop

Chainlink's xStocks feeds follow the US equities session. They stop around Saturday 01:00 UTC and resume from Monday 01:00 UTC (some an hour later). The xStocks pools on X Layer do not stop: they keep trading all weekend.

We measured it on chain over the weekend of 21 November 2026. Every pool kept moving, and on Sunday night the pools were closer to Monday's first Chainlink price than Friday's last price was, for every stock:

| Stock | Friday's last Chainlink price vs Monday | Sunday 23:00 pool price vs Monday |
|---|---|---|
| NVIDIA | −1.84% | +1.42% |
| S&P 500 | −1.12% | −0.64% |
| Nasdaq 100 | −1.41% | −0.31% |
| Tesla | −1.94% | +0.23% |
| SpaceX | −0.65% | +0.36% |
| Apple | −1.30% | −0.17% |

## The rule

When a stock's Chainlink price is frozen, Darwin prices it at **its own pool's current (spot) price**, the price a trade gets right now, but only if all of these hold:

- the spot price is within **1%** of the pool's one-hour time-weighted average (TWAP);
- that TWAP is within **10%** of the last Chainlink price;
- the pool's price moved within the last **6 hours** (a quiet pool is as frozen as the feed);
- the pool has at least an hour of history;
- its pair is priced too (Alphabet trades against the S&P 500 token).

If any condition fails, the stock has no price: no new money, no buy into a basket that holds it, and redeeming in kind stays open. The breaker does not trip for it: a closed stock is closed, not broken.

## Why the spot price is safe here

A flash loan can move a pool's spot price for one transaction, never its one-hour average. Push further than 1% and the stock loses its price instead of moving it. Push just inside the band and the attack loses money: on a fork of a Sunday, pushing NVIDIA 1.16% down, buying Frontier and pushing it back lost 43 USD on a 1,000 USD buy, 84 on 10,000 and 185 on 25,000. At 50,000 the circuit refused the trade.

The trade-policy circuit is also told the price comes from the pool and holds those legs to **1.5%** on a buy and **2%** on a sell, instead of 2% and 3%.

## Crypto

Crypto assets are priced by Chainlink around the clock.
