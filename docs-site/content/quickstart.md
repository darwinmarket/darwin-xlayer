# Quickstart

Buy a basket, follow it, and sell it, from [app.darwin.market/xlayer](https://app.darwin.market/xlayer).

## What you need

- A wallet that connects to X Layer (chain id 196), for example OKX Wallet or MetaMask.
- A little **OKB** for gas. A buy costs a few million gas, a fraction of a cent.
- A stablecoin on X Layer: **USDG**, **USDC** or **USD₮0**.

## Buy

1. Open a basket from the home page and press **Buy**, or scroll to the trade panel.
2. Connect your wallet.
3. Choose what you pay with and enter an amount.
4. **Approve** the stablecoin once for the router.
5. The app simulates the trade on chain and shows the shares you will receive. Press **Buy** and sign.

One transaction converts your stablecoin if needed, buys every asset of the basket on Uniswap, has each leg judged by the trade-policy circuit and mints your shares. If any leg is refused, the whole transaction reverts and you keep your stablecoin.

## Check what happened

After the trade, **See the proof** opens the trade's proof page: every leg's inputs and the circuit's verdict, re-evaluated in your browser and on chain. See [Verify a Trade](/circuits/verify).

Your positions and their value are under **Portfolio**.

## Sell

1. On the basket's page, switch the trade panel to **Sell**.
2. Enter the shares to sell and choose the stablecoin you want back.
3. Approve the shares once for the router, then sell.

## Redeem in kind

Always open, even when buying is closed or a price feed is down: **Redeem in kind** burns your shares and sends you your share of every asset in the basket, with no oracle, circuit or router involved.

## Good to know

- The very first buy of a new basket must bring at least **5 USD**. It opens the basket at 1.00 USD a share.
- When a basket's breaker is tripped, buying is closed; selling and redeeming stay open.
