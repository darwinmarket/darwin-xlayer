# Launch a Basket

Anyone can launch a basket from the [Studio](https://app.darwin.market/xlayer/studio). One transaction tapes out its methodology circuit and deploys the basket.

## Four steps

1. **Pick 1 to 8 assets** among the listed stocks, crypto and stablecoins, or start from a preset.
2. **Weights and band.** Whole percents summing to 100.
3. **Name it.** A name and a symbol.
4. **Tape out and launch.** Connect your wallet and sign.

While you edit, the Studio builds the methodology circuit live in your browser and shows its gates, its inputs and outputs, its truth table, and the gas it will add to each buy.

## What happens on chain

`DarwinStudio.createStrategy(name, symbol, assets, netlist)`:

1. Checks every asset is listed and the netlist is NAND gates only, at most 400 gates.
2. Tapes the circuit out on Darwin's TapeOut processor.
3. Evaluates the new circuit on all 16 inputs and refuses it unless it is a real methodology for your assets (see [Methodologies](/circuits/methodology)).
4. Deploys the basket and hands you the circuit's NFT.

## Cost

The processor's tape-out fee plus 0.00005 OKB per gate, paid in OKB: about **0.0063 OKB** for a typical 100-gate methodology, plus gas.

## After the launch

- Your basket appears under [Community Baskets](/studio/community) and has its own page.
- It has no shares yet. The first buy must bring at least 5 USD and opens it at 1.00 USD a share.
- **You earn a third of every 0.30% fee** your basket takes, paid in USDG, directly by the router.
- You can propose a new methodology, applied 3 days later. You can never move the assets, mint shares, pause exits or change the fee.
