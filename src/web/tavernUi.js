/**
 * Renders the GnomeQuest Tavern Web Companion Console with Adena Wallet integration,
 * live GnoWeb vm/qrender viewer, and gnokey/MsgCall transaction builder.
 */
export function renderTavernConsoleHtml ({ realmPath = 'gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern', chainId = 'gnoland-1' } = {}) {
  const safeRealm = String(realmPath).replace(/[<>"&]/g, '')
  const safeChain = String(chainId).replace(/[<>"&]/g, '')
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>GnomeQuest — Gno.land Tavern Bounties</title>
  <style>
    :root { --bg: #0f1210; --card: #181e1a; --border: #2a362e; --text: #f3f7f4; --muted: #9eb0a3; --accent: #f59e0b; --gno: #10b981; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: var(--bg); color: var(--text); margin: 0; padding: 24px; }
    .container { max-width: 980px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 20px; margin-bottom: 16px; }
    h1 { margin: 0; font-size: 1.45rem; }
    .muted { color: var(--muted); font-size: 0.9rem; }
    label { display: block; font-size: 0.85rem; font-weight: 600; margin: 10px 0 4px; }
    input, textarea { width: 100%; box-sizing: border-box; padding: 9px 11px; border-radius: 8px; border: 1px solid var(--border); background: #0f1210; color: var(--text); }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    button { background: var(--accent); color: #1c1917; border: 0; border-radius: 8px; padding: 9px 15px; font-weight: 700; cursor: pointer; margin-top: 12px; margin-right: 8px; }
    button.secondary { background: #2a362e; color: var(--text); }
    button.adena { background: var(--gno); color: #052e16; margin-top: 0; }
    pre { background: #0f1210; border: 1px solid var(--border); border-radius: 8px; padding: 12px; overflow-x: auto; font-size: 0.8rem; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div>
        <h1>GnomeQuest — Gno.land Tavern Bounties</h1>
        <p class="muted">Realm: <code>${safeRealm}</code> &middot; Chain: <code>${safeChain}</code></p>
      </div>
      <div>
        <button class="adena" id="connectAdenaBtn" type="button">Connect Adena Wallet</button>
        <span id="adenaStatus" class="muted">Not connected</span>
      </div>
    </div>

    <div class="card">
      <h2>Post Escrowed Bounty Quest (MsgCall Builder)</h2>
      <div class="grid">
        <div>
          <label for="callerAddress">Patron Gno Address (g1...)</label>
          <input id="callerAddress" placeholder="g1..." />
        </div>
        <div>
          <label for="rewardUgnot">Reward (ugnot, 1 GNOT = 1,000,000 ugnot)</label>
          <input id="rewardUgnot" type="number" value="1000000" />
        </div>
      </div>
      <div class="grid">
        <div>
          <label for="questTitle">Quest Title</label>
          <input id="questTitle" value="Build GnoWeb Leaderboard Widget" />
        </div>
        <div>
          <label for="deadlineHeight">Deadline Block Height</label>
          <input id="deadlineHeight" type="number" value="500000" />
        </div>
      </div>
      <label for="questDesc">Quest Specification</label>
      <textarea id="questDesc" rows="2">Deliver working .gno realm PR with unit tests.</textarea>
      <div>
        <button id="buildTxBtn" type="button">Build Adena &amp; gnokey Tx</button>
        <button id="renderBtn" type="button" class="secondary">Query GnoWeb vm/qrender</button>
      </div>
      <pre id="tavernOut">Ready. Build unsigned Adena MsgCall payloads or query Gno-RPC abci_query.</pre>
    </div>
  </div>
  <script>
    const out = document.getElementById('tavernOut');
    document.getElementById('connectAdenaBtn').addEventListener('click', async () => {
      if (!window.adena) {
        document.getElementById('adenaStatus').textContent = 'Install Adena Gno wallet extension';
        return;
      }
      await window.adena.AddEstablish('GnomeQuest Tavern');
      const acc = await window.adena.GetAccount();
      const addr = acc && acc.data && acc.data.address;
      if (addr) {
        document.getElementById('callerAddress').value = addr;
        document.getElementById('adenaStatus').textContent = addr.slice(0, 8) + '...' + addr.slice(-4);
      }
    });
    document.getElementById('buildTxBtn').addEventListener('click', async () => {
      const res = await fetch('/api/tx/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          callerAddress: document.getElementById('callerAddress').value.trim(),
          func: 'PostQuest',
          sendUgnot: Number(document.getElementById('rewardUgnot').value || 0),
          args: [
            document.getElementById('questTitle').value.trim(),
            document.getElementById('questDesc').value.trim(),
            'gno,bounty',
            document.getElementById('deadlineHeight').value.trim()
          ]
        })
      });
      out.textContent = JSON.stringify(await res.json(), null, 2);
    });
    document.getElementById('renderBtn').addEventListener('click', async () => {
      const res = await fetch('/api/gno/render?path=');
      out.textContent = JSON.stringify(await res.json(), null, 2);
    });
  </script>
</body>
</html>`
}
