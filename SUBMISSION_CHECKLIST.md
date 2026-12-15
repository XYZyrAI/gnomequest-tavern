# DoraHacks Gnome Tavern Hackathon Submission Checklist

- [x] **Hackathon:** Gnome Tavern Hackathon | Gno.land (`https://dorahacks.io/hackathon/gnome-tavern/detail`, closes Dec 18, 2026 `01:00 UTC`)
- [x] **Gno Toolchain & Keypair:** `gno` & `gnokey` `v1.9.0` installed in WSL (`~/.gno/bin`), key `gnomequest` generated at `g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c` (backup outside git in `~/.config/gno/gnomequest_KEY_BACKUP_DO_NOT_COMMIT.txt`)
- [x] **Gno Realm Code & Tests:** `realms/tavern/tavern.gno`, `realms/tavern/tavern_test.gno`, `realms/tavern/gnomod.toml` (`gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern`) verified via `gno test -v .` (`3/3` pass) & `gno lint -v .` on Gno `v1.9.0` (`gno = "0.9"`)
- [x] **Gno-RPC & Adena Companion:** Tendermint2 `abci_query` (`ResponseBase.Data` / `ResponseBase.Error`, `vm/qrender`, `vm/qeval`), `gnokey` & Adena `MsgCall` tx builder, pure-JS `TavernSimulator`
- [x] **Automated Node Verification:** `node --test tests/unit/*.test.js tests/integration/*.test.js` (`7/7` pass)
- [x] **Repo Hygiene, Submission Pack & Demo:** Root MIT `LICENSE`, `.gitignore`, `README.md`, `DEPLOY_GNOLAND.md`, `DEMO_SCRIPT.md`, `DORAHACKS_SUBMISSION_COPY.md`, `.env.example`, `66.0s` Emma demo MP4
- [ ] **Urgent `[YOU]` Step 1 — Before Dec 16 `01:00 UTC` (2nd & Final GNOT Gas Batch Cutoff):**
  1. Complete CAPTCHA at `https://faucet.gno.land` (or `https://onyx.testnets.gno.land/faucet`) to drip Onyx testnet GNOT to `g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c` (then tell the agent `"funded"` to deploy to `onyx-1` + verify GPAS, or run the `gnokey maketx addpkg` command in `DEPLOY_GNOLAND.md`).
  2. Submit BUIDL on `https://dorahacks.io/hackathon/gnome-tavern/detail` using `DORAHACKS_SUBMISSION_COPY.md` (includes Onyx deployment link & `g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c`) **before Dec 16 `01:00 UTC`** (2nd GNOT gas drop sends ~Dec 16 `13:00 UTC`). Join Discord `https://discord.gg/gnoland` (`#gnome-tavern-hackathon`) if GPAS support is needed.
- [ ] **Final `[YOU]` Step 2 — Before Dec 18 `01:00 UTC` (Mainnet Required for Judging):**
  1. Once mainnet GNOT arrives in `g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c`, deploy `realms/tavern` to `gnoland-1` (`https://rpc.gno.land:443`) using the **same** `gnomequest` key (`DEPLOY_GNOLAND.md`) and verify on `https://gpas.gno.land`.
  2. In DoraHacks **My BUIDLs -> Edit -> Details**, add the 2 `Mainnet deployment link` / `Mainnet realm or package path` lines from `DORAHACKS_SUBMISSION_COPY.md` at the top and save before **Dec 18 `01:00 UTC`**.
