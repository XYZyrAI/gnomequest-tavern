import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { PassThrough } from 'node:stream'
import { GnoRpcClient } from '../../src/gno/rpcClient.js'
import { TavernSimulator } from '../../src/simulator/tavernSim.js'
import { createTavernServer } from '../../src/server/app.js'

const PATRON = 'g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5'
const BUILDER = 'g1us8428u2a5satrlxzagqqa5m6vmuze025anjlj'

function dispatch (server, method, pathWithQuery, headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const req = new PassThrough()
    req.method = method
    req.url = pathWithQuery
    req.headers = { host: '127.0.0.1', ...headers }

    const res = new EventEmitter()
    res.statusCode = 200
    res._headers = {}
    res.setHeader = (k, v) => { res._headers[k.toLowerCase()] = v }
    res.writeHead = (code, hdrs = {}) => {
      res.statusCode = code
      for (const [k, v] of Object.entries(hdrs)) res._headers[k.toLowerCase()] = v
    }
    const chunks = []
    res.write = (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(String(c)))
    const onErr = (e) => reject(e)
    res.end = (c) => {
      server.removeListener('error', onErr)
      if (c) chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(String(c)))
      const text = Buffer.concat(chunks).toString('utf8')
      resolve({ status: res.statusCode, text: async () => text, json: async () => JSON.parse(text) })
    }
    server.once('error', onErr)
    server.emit('request', req, res)
    if (body) req.write(typeof body === 'string' ? body : JSON.stringify(body))
    req.end()
  })
}

describe('GnomeQuest Companion HTTP + Simulated Gno-RPC Integration', () => {
  const sim = new TavernSimulator({ chainHeight: 2000 })
  sim.creditAccount(PATRON, 5_000_000)
  const q = sim.postQuest({ caller: PATRON, sendUgnot: 2_000_000, title: 'Gno Indexer', deadlineHeight: 2500 })
  sim.claimQuest({ caller: BUILDER, questID: q.id, pitch: 'Go' })
  sim.submitProof({ caller: BUILDER, questID: q.id, repoURL: 'https://github.com/ex/idx', commitHash: 'deadbeef' })
  sim.approveAndPayout({ caller: PATRON, questID: q.id })

  const gnoRpcClient = new GnoRpcClient({
    rpcUrl: 'https://rpc.gno.land',
    realmPath: 'gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern',
    fetchImpl: async (_url, init) => {
      const rpc = JSON.parse(init.body)
      if (rpc.method === 'status') {
        return { ok: true, status: 200, json: async () => ({ result: { node_info: { network: 'gnoland-1' }, sync_info: { latest_block_height: '2001', catching_up: false } } }) }
      }
      const decoded = Buffer.from(rpc.params.data, 'base64').toString('utf8')
      let output = ''
      if (rpc.params.path === 'vm/qrender') {
        const subPath = decoded.split(':')[1] || ''
        output = sim.render(subPath)
      } else if (decoded.includes('GetQuestSummary(1)')) {
        output = sim.getQuestSummary(1)
      } else if (decoded.includes('GetReputation')) {
        output = sim.getReputation(BUILDER)
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ result: { response: { code: 0, value: Buffer.from(output, 'utf8').toString('base64') } } })
      }
    }
  })

  const server = createTavernServer({
    config: { chainId: 'gnoland-1', realmPath: 'gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern', rpcUrl: 'https://rpc.gno.land' },
    gnoRpcClient
  })

  it('serves Tavern Web UI, proxies Gno-RPC abci_query vm/qrender & vm/qeval, and builds Adena/gnokey tx', async () => {
    const health = await (await dispatch(server, 'GET', '/health')).json()
    assert.equal(health.ok, true)
    assert.equal(health.chainId, 'gnoland-1')

    const html = await (await dispatch(server, 'GET', '/')).text()
    assert.ok(html.includes('GnomeQuest'))
    assert.ok(html.includes('Connect Adena Wallet'))

    const renderRes = await (await dispatch(server, 'GET', '/api/gno/render?path=')).json()
    assert.ok(renderRes.markdown.includes('Gno Indexer'))

    const questRes = await (await dispatch(server, 'GET', '/api/gno/quest?id=1')).json()
    assert.equal(questRes.parsed.status, 'PAID')
    assert.equal(questRes.parsed.reward, '2000000')

    const repRes = await (await dispatch(server, 'GET', `/api/gno/reputation?address=${BUILDER}`)).json()
    assert.equal(repRes.parsed.completed, '1')

    const txRes = await (await dispatch(server, 'POST', '/api/tx/build', { 'content-type': 'application/json' }, {
      callerAddress: PATRON,
      func: 'PostQuest',
      sendUgnot: 1_000_000,
      args: ['New Bounty', 'Specs', 'gno', '3000']
    })).json()
    assert.equal(txRes.adenaPayload.messages[0].value.func, 'PostQuest')
    assert.ok(txRes.gnokeyCommand.includes('--chainid "gnoland-1"'))
  })
})
