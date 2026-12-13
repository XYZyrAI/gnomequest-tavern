# DoraHacks Gnome Tavern Hackathon Submission Checklist

- [x] **Hackathon:** Gnome Tavern Hackathon | Gno.land (`https://dorahacks.io/hackathon/gnome-tavern/detail`, closes Dec 18, 2026)
- [x] **Gno Realm Code & Tests:** `realms/tavern/tavern.gno`, `realms/tavern/tavern_test.gno`, `realms/tavern/gnomod.toml` using `chain/runtime`, `chain/banker`, `gno.land/p/nt/avl/v0`, `gno.land/p/nt/ufmt/v0`, `gno.land/p/nt/seqid/v0`
- [x] **Gno-RPC & Adena Companion:** Tendermint `abci_query` (`vm/qrender`, `vm/qeval`), `gnokey` & Adena `MsgCall` tx builder, pure-JS `TavernSimulator`
- [x] **Automated Node Verification:** `node --test tests/unit/*.test.js tests/integration/*.test.js`
- [x] **Deployment & Demo Docs:** `README.md`, `DEPLOY_GNOLAND.md`, `DEMO_SCRIPT.md`, `.env.example` (no secrets; no external push/deploy performed)
- [ ] **User Actions Before Dec 18, 2026:**
  1. Push `work\dorahacks-gnome-tavern\` to a public MIT GitHub repo.
  2. Run `gno test -v ./realms/tavern` and deploy via `gnokey maketx addpkg` (`DEPLOY_GNOLAND.md`) on Gno.land (`gnoland-1` / testnet).
  3. Record <=3-min demo per `DEMO_SCRIPT.md` and submit on DoraHacks.
