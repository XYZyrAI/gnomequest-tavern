# DoraHacks Submission Copy — GnomeQuest (Gno.land Gnome Tavern)

Use these copy-paste fields when submitting on `https://dorahacks.io/hackathon/gnome-tavern/detail` before **Dec 16, 2026 `01:00 UTC`** (for the 2nd & final mainnet GNOT gas batch).

---

## Form Fields

- **Project Name:** `GnomeQuest — Escrowed Tavern Bounties & Guild XP`
- **Tagline (Short Description):** `On-chain ugnot escrowed micro-bounties, proof verification, and AVL guild reputation realm on Gno.land with GnoWeb Markdown UI & Adena/Gno-RPC companion.`
- **GitHub Repository URL:** `https://github.com/XYZyrAI/gnomequest-tavern`
- **Live Demo / Companion App URL:** `https://gnomequest-tavern.vercel.app`
- **Demo Video URL (66.0s Emma walkthrough):** `https://github.com/XYZyrAI/gnomequest-tavern/releases/download/v1.0.0/gnomequest_emma.mp4`
- **Onyx Testnet Deployment Link (GnoWeb):** `https://onyx.testnets.gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern`
- **Onyx Testnet Realm Path:** `gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern`
- **Testnet Deploying Address (for 2nd GNOT Batch):** `g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c`
- **License:** `MIT`

---

## Description Body (Paste into Details)

```markdown
Onyx Testnet deployment link: https://onyx.testnets.gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern
Onyx Testnet realm path: gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern
Deployer address (g1): g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c

## Overview
**GnomeQuest** is an on-chain escrowed micro-bounty and guild reputation realm built in Gno (`gno = "0.9"`) for Gno.land (`onyx-1` / `gnoland-1`), paired with a live Tendermint2/Gno-RPC + Adena Wallet companion web console.

## On-Chain Architecture (`realms/tavern/tavern.gno`)
- **Escrowed `ugnot` Lifecycle:**
  1. `PostQuest(cur, title, description, tags, deadlineHeight)` locks attached `unsafe.OriginSend()` `ugnot` in the realm via direct EOA verification (`cur.Previous().IsUserCall()`) and tracks `totalEscrowedUgnot`.
  2. `ClaimQuest(cur, questID, pitch)` assigns a builder (`caller != q.Patron`) prior to `deadlineHeight`.
  3. `SubmitProof(cur, questID, repoURL, commitHash)` records verifiable deliverable metadata on-chain.
  4. `ApproveAndPayout(cur, questID)` releases escrowed `ugnot` via `banker.NewBanker(banker.BankerTypeRealmSend, cur)` and awards persistent guild XP (`100 + reward/10000`) in AVL trees.
  5. `CancelExpiredQuest(cur, questID)` protects patrons with full `ugnot` refunds when OPEN or past `deadlineHeight`.
- **Native GnoWeb Markdown UI (`Render(path)`):** Serves `/` (quest board), `/quest/<id>`, `/guild/<addr>`, and `/leaderboard` with dynamic `init(cur realm)` path resolution.
- **Read-only ABCI Inspection (`vm/qeval`):** `GetQuestSummary(id)` and `GetReputation(addr)`.

## Web & Adena Companion (`https://gnomequest-tavern.vercel.app`)
- Proxies live Tendermint2 `abci_query` (`vm/qrender`, `vm/qeval`) and `status` JSON-RPC calls against `rpc.gno.land`.
- Connects Adena Wallet (`window.adena.AddEstablish` / `GetAccount`) and builds unsigned `/vm.m_call` payloads + ready-to-run `gnokey maketx call` commands.

## Verification
- **GnoVM Unit & Lint (`gno v1.9.0`):** `3/3` tests passing (`TestQuestLifecycleAndEscrowPayout`, `TestCancelExpiredQuestRefundsPatron`, `TestQuestAccessControlAndExpiry`) and `gno lint -v .` clean.
- **Node.js Companion & Simulator Tests:** `7/7` unit & integration tests passing (`node --test tests/unit/*.test.js tests/integration/*.test.js`).
```

---

## Post-Dec 16 `13:00 UTC` Mainnet Update (Prepend to Top of Details Before Dec 18 `01:00 UTC`)

After receiving mainnet GNOT on `g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c` and deploying to `gnoland-1`, click **My BUIDLs -> Edit -> Details** on DoraHacks and prepend these exact 2 lines at the very top:

```text
Mainnet deployment link: https://gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern
Mainnet realm or package path: gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern
```
