import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { GnoRpcClient, isValidGnoAddress, parsePipeSummary } from '../../src/gno/rpcClient.js'
import { buildTavernContractCall } from '../../src/gno/txBuilder.js'

const PATRON_ADDR = 'g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5'

describe('Gno-RPC Client, Address Validation & Tx Builder', () => {
  it('validates Gno Bech32 addresses and parses pipe summaries', () => {
    assert.equal(isValidGnoAddress(PATRON_ADDR), true)
    assert.equal(isValidGnoAddress('0x1234'), false)
    assert.equal(isValidGnoAddress('g1invalid'), false)

    const parsed = parsePipeSummary('id=1|status=PAID|reward=2500000|title=RSS Feed')
    assert.equal(parsed.id, '1')
    assert.equal(parsed.status, 'PAID')
    assert.equal(parsed.reward, '2500000')

    const parsedTuple = parsePipeSummary('("id=2|status=OPEN|reward=1000000|title=Live TM2" string)')
    assert.equal(parsedTuple.id, '2')
    assert.equal(parsedTuple.status, 'OPEN')
    assert.equal(parsedTuple.title, 'Live TM2')
  })

  it('decodes live TM2 ResponseBase.Data payloads and surfaces ResponseBase.Error', async () => {
    const client = new GnoRpcClient({
      rpcUrl: 'https://rpc.gno.land',
      realmPath: 'gno.land/r/g1demo/tavern',
      fetchImpl: async (_url, init) => {
        const rpc = JSON.parse(init.body)
        if (rpc.params.path === 'vm/qrender') {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              result: {
                response: {
                  ResponseBase: {
                    Error: null,
                    Data: Buffer.from('# GnomeQuest', 'utf8').toString('base64'),
                    Log: '',
                    Info: ''
                  }
                }
              }
            })
          }
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({
            result: {
              response: {
                ResponseBase: {
                  Error: { '@type': '/vm.InvalidPkgPathError' },
                  Data: null,
                  Log: 'package not found',
                  Info: ''
                }
              }
            }
          })
        }
      }
    })

    assert.equal(await client.queryRender(''), '# GnomeQuest')
    await assert.rejects(() => client.queryEval('GetQuestSummary(1)'), /package not found/)
  })

  it('encodes abci_query vm/qrender & vm/qeval Base64 payloads and decodes responses', async () => {
    const client = new GnoRpcClient({
      rpcUrl: 'https://rpc.gno.land',
      realmPath: 'gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern',
      fetchImpl: async (_url, init) => {
        const rpc = JSON.parse(init.body)
        if (rpc.method === 'status') {
          return {
            ok: true,
            status: 200,
            json: async () => ({ result: { node_info: { network: 'gnoland-1' }, sync_info: { latest_block_height: '42000', catching_up: false } } })
          }
        }
        const decodedQuery = Buffer.from(rpc.params.data, 'base64').toString('utf8')
        if (rpc.params.path === 'vm/qrender') {
          assert.equal(decodedQuery, 'gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern:quest/1')
          return {
            ok: true,
            status: 200,
            json: async () => ({ result: { response: { code: 0, value: Buffer.from('# Quest #1', 'utf8').toString('base64') } } })
          }
        }
        assert.equal(decodedQuery, 'gno.land/r/g1tmwr9dzghveurdcwlvdex9mdcr2v7wwp4hag4c/tavern.GetQuestSummary(1)')
        return {
          ok: true,
          status: 200,
          json: async () => ({ result: { response: { code: 0, value: Buffer.from('id=1|status=OPEN', 'utf8').toString('base64') } } })
        }
      }
    })

    const st = await client.getStatus()
    assert.equal(st.network, 'gnoland-1')
    assert.equal(st.latestBlockHeight, 42000)

    const md = await client.queryRender('quest/1')
    assert.equal(md, '# Quest #1')

    const summary = await client.queryEval('GetQuestSummary(1)')
    assert.equal(summary, 'id=1|status=OPEN')
  })

  it('builds Adena MsgCall payload and gnokey maketx call command', () => {
    const built = buildTavernContractCall({
      callerAddress: PATRON_ADDR,
      func: 'PostQuest',
      args: ['Build Indexer', 'Track events', 'rpc', '500000'],
      sendUgnot: 1_500_000
    })
    assert.equal(built.adenaPayload.messages[0].type, '/vm.m_call')
    assert.equal(built.adenaPayload.messages[0].value.send, '1500000ugnot')
    assert.ok(built.gnokeyCommand.includes('--func "PostQuest"'))
    assert.ok(built.gnokeyCommand.includes('--send 1500000ugnot'))

    assert.throws(
      () => buildTavernContractCall({ callerAddress: PATRON_ADDR, func: 'EvilFunc' }),
      /Unsupported tavern realm function/
    )
  })
})
