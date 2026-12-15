# Demo Video Script — GnomeQuest on Gno.land

**Total Runtime:** ~2:30

1. **0:00 – 0:30 | Overview & Problem**
   - Introduce **GnomeQuest (`gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern`)**: an on-chain escrowed bounty & guild reputation realm on Gno.land with native GnoWeb Markdown UI and an Adena/Gno-RPC Web Companion.
2. **0:30 – 1:15 | Gno Realm Walkthrough (`realms/tavern/tavern.gno`)**
   - Walk through `PostQuest` (`banker.OriginSend()` escrow lock), `ClaimQuest`, `SubmitProof`, `ApproveAndPayout` (`banker.SendCoins` + AVL XP leaderboard), and `CancelExpiredQuest` refund protection.
   - Show `Render(path string)` GnoWeb pages (`/`, `/quest/1`, `/leaderboard`).
3. **1:15 – 2:00 | Web Companion & Adena Wallet (`http://127.0.0.1:3060/`)**
   - Connect Adena wallet, generate an unsigned `MsgCall` + `gnokey maketx call` command via `/api/tx/build`, and inspect live `vm/qrender` & `vm/qeval` ABCI queries.
4. **2:00 – 2:30 | Automated Tests & Deployment**
   - Run `node --test tests/unit/*.test.js tests/integration/*.test.js` showing full escrow/RPC verification passing offline, plus `DEPLOY_GNOLAND.md` commands.
