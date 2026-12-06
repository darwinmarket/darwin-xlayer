# Assets, Pools & Feeds

Every asset a basket can hold is listed in `DarwinOracle` with a Chainlink feed and a Uniswap v3 route.

## Stablecoins

| Asset | Token address | Pool |
|---|---|---|
| USDG (the quote) | `0x4ae46a509F6b1D9056937BA4500cb143933D2dc8` | — |
| USD₮0 | `0x779Ded0c9e1022225f8E0630b35a9b54bE713736` | USD₮0/USDG 0.01% `0x0cBe0dBE1400e57f371a38BD3b9bC80F7C3676dA` |
| USDC | `0xB6CEceAB302E2E4948951eE7843FC24E92933061` | USDC/USDG 0.01% `0xbB9a35F790EA6eA9763b99e885f33BCF95860d40` |

## Crypto

| Asset | Token address | Pool |
|---|---|---|
| xBTC | `0xb7C00000bcDEeF966b20B3D884B98E64d2b06b4f` | xBTC/USDG 0.05% `0x520F8c07A529FFb5230e76bCb8EA553D664e5b76` |
| xETH | `0xE7B000003A45145decf8a28FC755aD5eC5EA025A` | xETH/USDG 0.05% `0x6E18CEbFb9C5BBcf127b97a6daB026E941FfF6D5` |
| xSOL | `0x505000008DE8748DBd4422ff4687a4FC9bEba15b` | xSOL/USDG 0.05% `0x1284d2df2bF7DaC317D219d055Bd16F8259E06Df` |
| WOKB | `0xe538905cf8410324e03A5A23C1c177a474D59b2b` | WOKB/USDG 0.05% `0x5d7E3Ad08B0C52e460787677B0632Cd024Df437C` |

## Tokenized stocks (xStocks)

| Asset | Token address | Pool |
|---|---|---|
| NVIDIA `wNVDAx` | `0xa8ddb5Cd96b5222AFe198316E9A57CAA642850D5` | wNVDAx/USDG 0.05% `0x2a2B11730C2b6d99a58034A869dd810D7300a7b2` |
| S&P 500 `wSPYx` | `0xE7E553Cd128F0011777323A0b44a7b96EA1CB540` | wSPYx/USDG 0.05% `0x07c40850D14064D20eB0AfDEf9574675392f2c11` |
| Nasdaq 100 `wQQQx` | `0x4C1AE29c159838fC1b224636E28E086EB69101f7` | wQQQx/USDC 0.05% `0x2Bd90724ffc80ba22Ec7Af8CFd2B4b51Ff395b04` |
| Tesla `wTSLAx` | `0xc3FdBe3A68EE5dE461D30415a8165cf9Aefe1171` | wTSLAx/USDC 0.05% `0x6A58944EEd3d2074E137Eb4e94b302FE4AF247a6` |
| SpaceX `wSPCXx` | `0x8e2eeD8b8B5E13Ea7BF38e50d7821d2C57309072` | wSPCXx/USDG 0.05% `0x535AabfAF9A6Fbc1A04317b98885706dc6Bf1650` |
| Apple `wAAPLx` | `0x943BF64D566c32A2Bcd41AC92FB63C111cC9De8f` | wAAPLx/USDC 0.05% `0xfDd9f2a36645Ab7A65e04B32CC23a4184728b47c` |
| Alphabet `wGOOGLx` | `0xf8c5308F80E459bb53d9EbE689854d9cBb2Caa6f` | wGOOGLx/wSPYx 0.05% `0x091F2AbEb246fC3A186457Af9e3aaaB3C78E6832` |
| Circle `wCRCLx` | `0xb11134F14d5B94DB60d4599DfdC3bF1bbA2150e8` | wCRCLx/xBTC 0.05% `0x5A87091008124f5C879844905B7F9A1Cd315Faf1` |
| MicroStrategy `wMSTRx` | `0x30987adF0B11dc698438a99BA04ec3a1AB2c7EaB` | wMSTRx/xBTC 0.05% `0xe08a6B107981d8a94eE9cEA32dD297aEF2d810e8` |

## Chainlink feeds

Each asset has a Chainlink price feed on X Layer. Darwin also reads:

- the **X Layer sequencer uptime** feed (no buy while the sequencer is down or within an hour of a restart);
- the **xBTC/BTC** exchange-rate feed (backing below 0.995 trips the breaker).

The full list of feeds, pools and routes is in [contracts/script/XLayer.sol](https://github.com/darwinmarket/darwin-xlayer/blob/main/contracts/script/XLayer.sol).
