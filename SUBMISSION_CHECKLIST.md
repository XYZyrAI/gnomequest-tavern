# DoraHacks Gnome Tavern Hackathon Submission Checklist

- [x] **Hackathon:** Gnome Tavern Hackathon | Gno.land (`https://dorahacks.io/hackathon/gnome-tavern/detail`, closes Dec 18, 2026 `01:00 UTC`)
- [x] **DoraHacks BUIDL Submitted (Before Dec 16 `01:00 UTC` Cutoff):** `https://dorahacks.io/build/54614` (**TavernQuest — Escrowed Micro-Bounties & Guild XP**, Status: `Under Review`)
- [x] **Gno Toolchain & Keypair:** `gno` & `gnokey` `v1.9.0` installed in WSL (`~/.gno/bin`), key `gnomequest` at `g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c` (backup outside git)
- [x] **Onyx Testnet (`onyx-1`) Live & GPAS Passed:**
  - `addpkg` TX: `+ULXXfpL30MwAowP99RPxLypCierChmcL+V9f+11pkI=` (height `1872371`)
  - GPAS Status (`https://gpas.onyx.testnets.gno.land`): **`passed`** (`2026-12-15T07:12:00Z`)
  - Live `PostQuest` Smoke Test TX: `fa9SgPOnWvVPWGFFD3YUZaS4joYJ69WY8Rc2jsdqxtg=` (height `1872435`, Quest `#1` `1,000,000 ugnot` escrowed)
  - GnoWeb: `https://onyx.testnets.gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern`
- [x] **Gno Realm & Companion Tests:** `3/3` `gno test -v .` & `gno lint -v .` (`v1.9.0`, `gno = "0.9"`) + `7/7` `node --test` pass; live companion + MP4 CDN at `https://gnomequest-tavern.vercel.app` & `https://gnomequest-tavern.vercel.app/gnomequest_emma.mp4`
- [ ] **Final Step — After Mainnet GNOT Batch (~Dec 16 `13:00 UTC`) & Before Dec 18 `01:00 UTC`:**
  1. Deploy `realms/tavern` to `gnoland-1` (`https://rpc.gno.land:443`) using the **same** `gnomequest` key (`DEPLOY_GNOLAND.md`, `-gas-wanted "25000000"`) and verify on `https://gpas.gno.land`.
  2. Run `PostQuest` smoke test (`-gas-wanted "8000000"`) on `gnoland-1`.
  3. On `https://dorahacks.io/build/54614` (`My BUIDLs -> Edit -> Details`), prepend the 2 `Mainnet deployment link` / `Mainnet realm or package path` lines from `DORAHACKS_SUBMISSION_COPY.md` and save before **Dec 18 `01:00 UTC`**.
