# GnomeQuest — Gno.land Escrowed Tavern Bounties & Reputation Guild

Built for **DoraHacks — Gnome Tavern Hackathon | Gno.land** (`40,000 GNOT` prize pool, closes Dec 18, 2026).

- **DoraHacks BUIDL:** https://dorahacks.io/build/54614 (**TavernQuest — Escrowed Micro-Bounties & Guild XP**)
- **Live Companion App:** https://gnomequest-tavern.vercel.app
- **Canonical Gno Realm Path:** `gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern`
- **Onyx Testnet (`onyx-1`) GnoWeb:** https://onyx.testnets.gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern (GPAS: `passed` `2026-12-15T07:12:00Z`; `addpkg` TX `+ULXXfpL30MwAowP99RPxLypCierChmcL+V9f+11pkI=`, `PostQuest` TX `fa9SgPOnWvVPWGFFD3YUZaS4joYJ69WY8Rc2jsdqxtg=`)
- **Mainnet (`gnoland-1`) GnoWeb:** https://gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern
- **Demo Video (66.0s):** [Stream `gnomequest_emma.mp4`](https://gnomequest-tavern.vercel.app/gnomequest_emma.mp4) ([GitHub Release Mirror](https://github.com/XYZyrAI/gnomequest-tavern/releases/download/v1.0.0/gnomequest_emma.mp4))
- **Verification:** `3/3` `gno test -v .` & `gno lint -v .` (`v1.9.0`, `gno = "0.9"`) + `7/7` `node --test` suites pass.

![GnomeQuest Tavern Console](./assets/gnomequest-preview.png)

---

## Architecture

1. **Gno.land Realm (`realms/tavern/tavern.gno`, `tavern_test.gno`):**
   - Uses current Gno packages: `chain`, `chain/banker`, `chain/runtime`, `gno.land/p/nt/avl/v0`, `gno.land/p/nt/seqid/v0`, `gno.land/p/nt/ufmt/v0`.
   - Full escrowed `ugnot` lifecycle: `PostQuest` -> `ClaimQuest` -> `SubmitProof` -> `ApproveAndPayout` (plus `CancelExpiredQuest` refund protection).
   - Guild XP & leaderboard stored in persistent AVL trees and rendered via GnoWeb `Render(path string)` (`/`, `/quest/<id>`, `/guild/<addr>`, `/leaderboard`).
2. **Tendermint / Gno-RPC Web & Adena Companion (`src/`):**
   - `src/gno/rpcClient.js`: ABCI JSON-RPC 2.0 `abci_query` (`vm/qrender`, `vm/qeval`) and `status` client with Bech32 `g1...` validation.
   - `src/gno/txBuilder.js`: Adena Wallet `DoContract` (`MsgCall`) payload and `gnokey maketx call` generator.
   - `src/simulator/tavernSim.js`: Faithful pure-JS state simulator mirroring `tavern.gno` escrow & rendering invariants for offline verification.
   - `src/web/tavernUi.js` & `src/server/app.js`: Interactive web console with Adena wallet connect (`GET /`) and `/api/gno/*` endpoints.

---

## Quick Start & Tests

```bash
# Run offline Node.js unit & integration tests (zero external deps)
node --test tests/unit/*.test.js tests/integration/*.test.js

# Run Gno unit tests (on a machine with gno CLI installed)
gno test -v ./realms/tavern

# Start Web Companion locally
cp .env.example .env
node src/index.js
```
