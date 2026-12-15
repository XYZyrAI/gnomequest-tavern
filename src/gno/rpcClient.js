const GNO_ADDR_RE = /^g1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{38}$/

/**
 * Validates a Gno.land Bech32 account address (`g1...`, 40 chars).
 */
export function isValidGnoAddress (addr) {
  return typeof addr === 'string' && GNO_ADDR_RE.test(addr.trim())
}

/**
 * Parses pipe-delimited output from `tavern.GetQuestSummary` or `tavern.GetReputation`,
 * supporting both plain text and Gno TM2 `vm/qeval` tuple strings like `("id=1|..." string)`.
 */
export function parsePipeSummary (raw) {
  let text = String(raw || '').trim()
  const tupleMatch = text.match(/^\("([\s\S]*)"\s+string\)$/)
  if (tupleMatch) {
    text = tupleMatch[1].replace(/\\"/g, '"').replace(/\\n/g, '\n')
  }
  const out = {}
  for (const part of text.split('|')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    const k = part.slice(0, idx).trim()
    const v = part.slice(idx + 1).trim()
    out[k] = v
  }
  return out
}

function decodeAbciResponse (result, queryPath) {
  const resp = result?.response
  const base = resp?.ResponseBase
  if (base?.Error) {
    throw new Error(`Gno ${queryPath} error: ${base.Log || base.Info || JSON.stringify(base.Error)}`)
  }
  if (resp?.code && resp.code !== 0) {
    throw new Error(`Gno ${queryPath} error (${resp.code}): ${resp.log || resp.info}`)
  }
  const b64 = base?.Data || resp?.value
  return b64 ? Buffer.from(b64, 'base64').toString('utf8') : ''
}

/**
 * Tendermint / Gno-RPC JSON-RPC 2.0 client supporting `abci_query` (`vm/qrender`, `vm/qeval`) and `status`.
 */
export class GnoRpcClient {
  constructor ({
    rpcUrl = 'https://rpc.gno.land',
    realmPath = 'gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern',
    fetchImpl = globalThis.fetch,
    timeoutMs = 12_000
  } = {}) {
    this.rpcUrl = rpcUrl.replace(/\/+$/, '')
    this.realmPath = realmPath
    this.fetchImpl = fetchImpl
    this.timeoutMs = timeoutMs
    this._id = 0
  }

  async callRpc (method, params = {}) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), this.timeoutMs)
    try {
      const res = await this.fetchImpl(this.rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: ++this._id, method, params }),
        signal: controller.signal
      })
      if (!res.ok) {
        const txt = await res.text().catch(() => '')
        throw new Error(`Gno RPC HTTP ${res.status}: ${txt.slice(0, 180)}`)
      }
      const payload = await res.json()
      if (payload.error) {
        throw new Error(payload.error.message || 'Gno JSON-RPC error')
      }
      return payload.result
    } finally {
      clearTimeout(timer)
    }
  }

  /**
   * Queries chain status (`status`) returning network/chainId and latest block height.
   */
  async getStatus () {
    const result = await this.callRpc('status')
    return {
      network: result?.node_info?.network || '',
      latestBlockHeight: Number(result?.sync_info?.latest_block_height || 0),
      catchingUp: Boolean(result?.sync_info?.catching_up)
    }
  }

  /**
   * Executes an ABCI `vm/qrender` query for a GnoWeb realm subpath (e.g. `""` or `"quest/1"`).
   */
  async queryRender (subPath = '') {
    const cleanSub = String(subPath || '').replace(/^\/+/, '')
    const queryStr = `${this.realmPath}:${cleanSub}`
    const encoded = Buffer.from(queryStr, 'utf8').toString('base64')
    const result = await this.callRpc('abci_query', { path: 'vm/qrender', data: encoded })
    return decodeAbciResponse(result, 'vm/qrender')
  }

  /**
   * Executes an ABCI `vm/qeval` expression against the configured realm (e.g. `GetQuestSummary(1)`).
   */
  async queryEval (expression) {
    const queryStr = `${this.realmPath}.${expression}`
    const encoded = Buffer.from(queryStr, 'utf8').toString('base64')
    const result = await this.callRpc('abci_query', { path: 'vm/qeval', data: encoded })
    return decodeAbciResponse(result, 'vm/qeval')
  }
}
