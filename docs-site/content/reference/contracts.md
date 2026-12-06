# Deployed Contracts

X Layer mainnet, chain id **196**. Deployed on 1 December 2026 (block 77,363,321). Source: [deployments/xlayer.json](https://github.com/darwinmarket/darwin-xlayer/blob/main/deployments/xlayer.json).

## Core

| Contract | Address |
|---|---|
| `DarwinRouter` | `0x503A8dbCf6f181615C1868868F95c5Ed3334e884` |
| `DarwinStudio` | `0x8D219e9510b8bF766A6C6Ab1158A9AE8DF44A5ac` |
| `DarwinGuard` | `0x6af40AcfB3aeC9be60078904dFbA16607f878Ffa` |
| `DarwinOracle` | `0xd4619dDc05Cc10EcbbDe56906d8DFf91b529C399` |
| TapeOut processor | `0xe438C515597A446F305Ce52D5AA240CA00db2143` |
| Treasury | `0x0B1867F2F78AdBC77d6efeDb58D7A46533d5484c` |

Circuits on the processor: trade policy is circuit **#1**, the breaker circuit **#2**.

## Darwin's baskets

| Basket | Token | Address |
|---|---|---|
| US Tech | `TECHdw` | `0x504E44377F768D5c41E43d3724940a0Efc163069` |
| US Core | `COREdw` | `0x01f09e3CF904454D2045AbEaBE18a838A55501c5` |
| Frontier | `FRONTdw` | `0x1a1848CA6DD565a610a62a1629e417B3f57dcF12` |
| Crypto Equities | `CRYPTOEQdw` | `0x874273438845ec3887610dEE0DAbc0B0c776728a` |
| OKX Ecosystem | `OKXdw` | `0xCC33DfD8d0f4A7bbFC948319c6b3fcfE7AA9d37e` |

Not shown in the app (empty): All Weather `0x6B0528F988Efe777679A3a61C3E1978489C8Be2A`, Blue Chip `0xcbff74F0472fb5eBF511ee82d11e4a3d8b9CE006`, Balanced `0xc8a5532e3a8e1B1f35A52C58747e316F992627E3`.

Every basket, community ones included: `DarwinStudio.allBaskets()`.

## Explorer

[OKLink X Layer explorer](https://www.oklink.com/xlayer). Public RPC: `https://rpc.xlayer.tech`.
