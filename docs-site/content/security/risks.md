# Risks

Darwin on X Layer was built during a hackathon. **It is not audited by a third party. Do not put in more than you can afford to lose.**

## Tokenized stocks

xStocks are issued by a third party and are only as good as their issuer and custodian. Darwin prices them with Chainlink's equity feeds and their pools, and does not verify their backing: no reserve feed exists for them on X Layer.

## TapeOut

The TapeOut processor is third-party, upgradeable and unaudited. Darwin pins the implementation and fails closed if it changes, but it cannot defend against a bug in the pinned version.

## Oracles

A wrong Chainlink answer within 2% of the pool would pass. Both would have to be wrong at once.

## Weekend pricing

Someone holding a stock's pool off its true price for a full hour, against every arbitrageur, moves its TWAP. The price stays within 10% of the last Chainlink price, and the spot price used may sit up to 1% beyond that TWAP. The cost of holding a pool of about 1 million USD off for an hour is expected to exceed the gain; arbitrage speed was not measured.

## Liquidity

Large trades cost more. The trade-policy circuit refuses a leg whose execution is more than 2% from the oracle (3% on a sell), so a large trade may be refused rather than executed badly.

## Holidays

The session calendar knows weekends, not exchange holidays. On a holiday the equity feeds go past their heartbeat and stocks are priced by their pools, like on a weekend.

## Market risk

A basket's value follows the assets it holds. Darwin does not protect against prices going down.
