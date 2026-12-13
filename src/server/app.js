import http from 'node:http'
import { URL } from 'node:url'
import { parsePipeSummary } from '../gno/rpcClient.js'
import { buildTavernContractCall } from '../gno/txBuilder.js'
import { renderTavernConsoleHtml } from '../web/tavernUi.js'

const MAX_BODY_BYTES = 1024 * 1024

function readJsonBody (req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > MAX_BODY_BYTES) {
        reject(new Error('Request body too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8')
      try {
        resolve(text ? JSON.parse(text) : {})
      } catch {
        reject(new Error('Invalid JSON payload'))
      }
    })
    req.on('error', reject)
  })
}

function sendJson (res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  })
  res.end(JSON.stringify(payload))
}

/**
 * Creates the GnomeQuest HTTP request handler bridging Gno-RPC `vm/qrender` / `vm/qeval`,
 * Adena/gnokey transaction generation, and the interactive Web Console.
 */
export function createTavernHandler ({ config, gnoRpcClient }) {
  return async (req, res) => {
    try {
      const reqUrl = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`)
      const pathname = reqUrl.pathname

      if (req.method === 'GET' && pathname === '/health') {
        return sendJson(res, 200, {
          ok: true,
          service: 'gnome-tavern-gno-bounties',
          chainId: config.chainId,
          realmPath: config.realmPath
        })
      }

      if (req.method === 'GET' && pathname === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(renderTavernConsoleHtml({ realmPath: config.realmPath, chainId: config.chainId }))
        return
      }

      if (req.method === 'GET' && pathname === '/api/gno/status') {
        const status = await gnoRpcClient.getStatus()
        return sendJson(res, 200, status)
      }

      if (req.method === 'GET' && pathname === '/api/gno/render') {
        const subPath = reqUrl.searchParams.get('path') || ''
        const markdown = await gnoRpcClient.queryRender(subPath)
        return sendJson(res, 200, { realmPath: config.realmPath, subPath, markdown })
      }

      if (req.method === 'GET' && pathname === '/api/gno/quest') {
        const id = Number.parseInt(reqUrl.searchParams.get('id') || '0', 10)
        if (!Number.isInteger(id) || id <= 0) {
          return sendJson(res, 400, { error: 'Positive integer quest id is required' })
        }
        const raw = await gnoRpcClient.queryEval(`GetQuestSummary(${id})`)
        return sendJson(res, 200, { raw, parsed: parsePipeSummary(raw) })
      }

      if (req.method === 'GET' && pathname === '/api/gno/reputation') {
        const addr = (reqUrl.searchParams.get('address') || '').trim()
        if (!addr) return sendJson(res, 400, { error: 'address is required' })
        const raw = await gnoRpcClient.queryEval(`GetReputation(${JSON.stringify(addr)})`)
        return sendJson(res, 200, { raw, parsed: parsePipeSummary(raw) })
      }

      if (req.method === 'POST' && pathname === '/api/tx/build') {
        const body = await readJsonBody(req)
        const tx = buildTavernContractCall({
          callerAddress: body.callerAddress,
          realmPath: config.realmPath,
          chainId: config.chainId,
          remote: config.rpcUrl,
          func: body.func,
          args: body.args || [],
          sendUgnot: body.sendUgnot ?? 0
        })
        return sendJson(res, 200, tx)
      }

      return sendJson(res, 404, { error: 'Not found' })
    } catch (err) {
      return sendJson(res, 400, { error: err?.message || 'Request failed' })
    }
  }
}

/**
 * Creates the GnomeQuest Node http.Server instance.
 */
export function createTavernServer ({ config, gnoRpcClient }) {
  return http.createServer(createTavernHandler({ config, gnoRpcClient }))
}
