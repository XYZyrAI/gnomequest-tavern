# Deploying GnomeQuest to Gno.land (`gnoland-1` / Testnet)

## 1. Run Gno Realm Unit Tests (Local Machine with `gno` Installed)

```bash
cd realms/tavern
gno test -v .
```

## 2. Deploy Realm (`gnokey maketx addpkg`)

Replace `<namespace>` (your registered Gno.land namespace, e.g. `gnome`) and `<key_name>`:

```bash
gnokey maketx addpkg \
  --pkgpath "gno.land/r/<namespace>/tavern" \
  --pkgdir "./realms/tavern" \
  --gas-fee "1000000ugnot" \
  --gas-wanted "10000000" \
  --broadcast \
  --chainid "gnoland-1" \
  --remote "https://rpc.gno.land:443" \
  <key_name>
```

*(For Gno Onyx / testnet deployment, set `--chainid` and `--remote` to the active testnet RPC.)*

## 3. Smoke-Test via `gnokey` & Tendermint `abci_query`

```bash
# Post a 1 GNOT (1,000,000 ugnot) quest
gnokey maketx call \
  --pkgpath "gno.land/r/<namespace>/tavern" \
  --func "PostQuest" \
  --args "Build GnoWeb RSS Feed" \
  --args "Render Atom feed for realm posts" \
  --args "gnoweb,rss" \
  --args "5000000" \
  --send "1000000ugnot" \
  --gas-fee "1000000ugnot" \
  --gas-wanted "5000000" \
  --broadcast \
  --chainid "gnoland-1" \
  --remote "https://rpc.gno.land:443" \
  <key_name>

# Read-only GnoWeb render check (vm/qrender)
gnokey query vm/qrender --data "gno.land/r/<namespace>/tavern:" --remote "https://rpc.gno.land:443"

# Read-only quest state check (vm/qeval)
gnokey query vm/qeval --data "gno.land/r/<namespace>/tavern.GetQuestSummary(1)" --remote "https://rpc.gno.land:443"
```
