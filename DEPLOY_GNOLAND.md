# Deploying GnomeQuest to Gno.land (`onyx-1` Testnet -> `gnoland-1` Mainnet)

## 1. Configured Option A Namespace & Deployer Key

- **Key Name:** `gnomequest` (WSL `~/.config/gno`)
- **Deployer Address:** `g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c`
- **Canonical Realm Path:** `gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern`
- `realms/tavern/gnomod.toml`, `.env.example`, `src/`, `tests/`, and `tavern.gno` (`init(cur realm)` dynamic `realmWebPrefix`) are all pre-configured for this permissionless `g1...` address namespace (`0` extra GNOT registration cost).

## 2. `gno` & `gnokey` Setup (WSL Ubuntu)

`gno` and `gnokey` (`v1.9.0`) are installed in WSL at `~/.gno/bin` (`PATH` added in `~/.bashrc`).

```bash
gnokey version
gnokey list   # shows gnomequest -> g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c
```

*(Local `gno test` uses `GNOROOT` pointing to a `gnolang/gno` checkout: `cd realms/tavern && gno test -v .`.)*

## 3. Step A — Deploy to Onyx Testnet (`onyx-1`) & Pass GPAS BEFORE Dec 16 `01:00 UTC`

1. Fund `g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c` from the Onyx testnet faucet (requires human CAPTCHA):
   - `https://faucet.gno.land` or `https://onyx.testnets.gno.land/faucet`
2. Deploy `realms/tavern` to Onyx Testnet (`onyx-1`):

```bash
cd /mnt/c/Users/PC/.gemini/antigravity/scratch/BuildingCryptoBounties/work/dorahacks-gnome-tavern
gnokey maketx addpkg \
  -pkgpath "gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern" \
  -pkgdir "./realms/tavern" \
  -gas-fee "1000000ugnot" \
  -gas-wanted "25000000" \
  -max-deposit "50000000ugnot" \
  -broadcast \
  -chainid "onyx-1" \
  -remote "https://rpc.onyx.testnets.gno.land:443" \
  gnomequest
```

3. Verify GPAS approval on Onyx: `https://gpas.onyx.testnets.gno.land` (or `https://gpas.latest.testnets.gno.land`) and live GnoWeb at `https://onyx.testnets.gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern`.
4. Submit your BUIDL on DoraHacks (`https://dorahacks.io/hackathon/gnome-tavern/detail`) **before Dec 16 `01:00 UTC`** using `DORAHACKS_SUBMISSION_COPY.md` so organizers send the **2nd & final GNOT mainnet gas batch** (~Dec 16 `13:00 UTC`) to `g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c`.

## 4. Step B — Deploy to Mainnet (`gnoland-1`) Using the SAME Key

Once mainnet GNOT arrives in `g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c`:

```bash
cd /mnt/c/Users/PC/.gemini/antigravity/scratch/BuildingCryptoBounties/work/dorahacks-gnome-tavern
gnokey maketx addpkg \
  -pkgpath "gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern" \
  -pkgdir "./realms/tavern" \
  -gas-fee "1000000ugnot" \
  -gas-wanted "25000000" \
  -max-deposit "50000000ugnot" \
  -broadcast \
  -chainid "gnoland-1" \
  -remote "https://rpc.gno.land:443" \
  gnomequest
```

Verify GPAS on mainnet (`https://gpas.gno.land`) and GnoWeb (`https://gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern`), then smoke-test:

```bash
# Post a 1 GNOT (1,000,000 ugnot) quest
gnokey maketx call \
  -pkgpath "gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern" \
  -func "PostQuest" \
  -args "Build GnoWeb RSS Feed" \
  -args "Render Atom feed for realm posts" \
  -args "gnoweb,rss" \
  -args "5000000" \
  -send "1000000ugnot" \
  -gas-fee "1000000ugnot" \
  -gas-wanted "8000000" \
  -broadcast \
  -chainid "gnoland-1" \
  -remote "https://rpc.gno.land:443" \
  gnomequest

# Read-only GnoWeb render check (vm/qrender)
gnokey query vm/qrender -data "gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern:" -remote "https://rpc.gno.land:443"

# Read-only quest state check (vm/qeval)
gnokey query vm/qeval -data "gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern.GetQuestSummary(1)" -remote "https://rpc.gno.land:443"
```

Finally, update **My BUIDLs -> Edit -> Details** on DoraHacks before **Dec 18 `01:00 UTC`** with these two lines at the top:

```text
Mainnet deployment link: https://gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern
Mainnet realm or package path: gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern
```
