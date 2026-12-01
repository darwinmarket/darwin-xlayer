#!/bin/bash
# First buys of every Darwin basket on X Layer mainnet, from the Darwin wallet.
# usage: scripts/first-buys.sh [rpc] [usdg per basket]   (default: public RPC, 12 USDG)
# Only the baskets Darwin shows are bought (ONLY, by symbol).
# Each buy pays USDG and receives at least 95% of it in basket shares (one share = 1 USD at
# launch; the very first buy of a basket also locks 1 share forever, against empty-basket
# share inflation), or reverts. A failed buy does not stop the others.
set -u
R=${1:-https://rpc.xlayer.tech}
AMOUNT=${2:-12}
ONLY=${ONLY:-TECHdw COREdw FRONTdw CRYPTOEQdw OKXdw}
COUNT=$(echo $ONLY | wc -w | tr -d ' ')
KEY=$(cat ~/.config/xlayer/darwin.key)
DIR=$(cd "$(dirname "$0")/.." && pwd)
J=$DIR/deployments/xlayer.json
USDG=0x4ae46a509F6b1D9056937BA4500cb143933D2dc8
ROUTER=$(python3 -c "import json;print(json.load(open('$J'))['router'])")
BASKETS=$(python3 -c "import json;print(' '.join(json.load(open('$J'))['baskets']))")
ME=$(cast wallet address --private-key "$KEY")
IN=$((AMOUNT * 1000000))                       # USDG has 6 decimals
MIN=$(python3 -c "print(($AMOUNT - 1) * 95 * 10**16)") # shares have 18 decimals; 1 share is locked

echo "wallet $ME   router $ROUTER   $AMOUNT USDG per basket"
echo "USDG before: $(cast call $USDG 'balanceOf(address)(uint256)' $ME -r $R | cut -d' ' -f1)"
cast send $USDG 'approve(address,uint256)' $ROUTER $((IN * COUNT)) --private-key "$KEY" -r $R >/dev/null && echo "approved $((AMOUNT * COUNT)) USDG"
for B in $BASKETS; do
  N=$(cast call $B 'symbol()(string)' -r $R | tr -d '"')
  case " $ONLY " in *" $N "*) ;; *) continue ;; esac
  if [ "$(cast call $B 'totalSupply()(uint256)' -r $R | cut -d' ' -f1)" != "0" ]; then echo "$N: already bought, skipped"; continue; fi
  OUT=$(cast send $ROUTER 'buy(address,address,uint256,uint256,uint256,address)' $B $USDG $IN $MIN 9999999999 $ME \
    --gas-limit 20000000 --private-key "$KEY" -r $R --json 2>&1)
  if echo "$OUT" | grep -q '"status":"0x1"'; then
    TX=$(echo "$OUT" | python3 -c 'import json,sys;print(json.load(sys.stdin)["transactionHash"])')
    S=$(cast call $B 'balanceOf(address)(uint256)' $ME -r $R | cut -d' ' -f1)
    echo "$N: bought, $(python3 -c "print(round($S/1e18,4))") shares   tx $TX"
  else
    echo "$N: FAILED $(echo "$OUT" | grep -o 'revert[^"]*\|Error[^"]*' | head -1)"
  fi
done
echo "USDG after: $(cast call $USDG 'balanceOf(address)(uint256)' $ME -r $R | cut -d' ' -f1)"
